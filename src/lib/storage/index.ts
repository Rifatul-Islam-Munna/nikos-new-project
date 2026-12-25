import "server-only";
import { access, mkdir, realpath, unlink, writeFile } from "node:fs/promises";
import { constants } from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { DeleteObjectCommand, HeadBucketCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import type { StorageSetting } from "@/generated/prisma/client";
import prisma from "@/lib/prisma";
import { decryptStorageSecret } from "@/lib/storage-secret";
import { httpsBase, objectKey, publicUrl, safeFolder, StorageValidationError } from "./validation";
import { environmentR2 } from "./environment";

type Provider = "LOCAL" | "S3" | "R2";
export type StorageSettings = Partial<StorageSetting> & {
  activeProvider: Provider;
  r2Credentials?: { accessKeyId: string; secretAccessKey: string };
};
export type StorageResult = { provider: Provider; key: string; url: string; filename: string; bucket?: string; endpoint?: string };
const formats: Record<string, { mime: string; extension: string }> = {
  jpeg: { mime: "image/jpeg", extension: "jpg" }, png: { mime: "image/png", extension: "png" },
  webp: { mime: "image/webp", extension: "webp" }, heif: { mime: "image/avif", extension: "avif" }, avif: { mime: "image/avif", extension: "avif" },
};
export async function storageSettings(): Promise<StorageSettings | null> {
  const configured = environmentR2();
  const saved = await prisma.storageSetting.findUnique({ where: { id: "storage" } });
  return configured ? { ...saved, ...configured } : saved;
}

export function remoteConfiguration(settings: StorageSettings, provider: "R2" | "S3") {
  const r2 = provider === "R2";
  const bucket = r2 ? settings.r2Bucket : settings.s3Bucket;
  const encryptedAccess = r2 ? settings.r2AccessKeyEncrypted : settings.s3AccessKeyEncrypted;
  const encryptedSecret = r2 ? settings.r2SecretKeyEncrypted : settings.s3SecretKeyEncrypted;
  const credentials = r2 ? settings.r2Credentials : undefined;
  const region = r2 ? "auto" : settings.s3Region;
  const base = r2 ? settings.r2CdnUrl || settings.r2PublicUrl : settings.s3CdnUrl || settings.s3PublicUrl;
  if (!bucket || !/^(?!.*\.\.)[a-z0-9][a-z0-9.-]{1,61}[a-z0-9]$/.test(bucket) || (!credentials && (!encryptedAccess || !encryptedSecret)) || !base || !region || (!r2 && !/^[a-z]{2}(?:-[a-z]+)+-\d+$/.test(region))) throw new StorageValidationError(`${provider} storage configuration is incomplete or invalid.`);
  let endpoint: string | undefined;
  if (r2) {
    if (!settings.r2AccountId || !/^[a-f0-9]{32}$/i.test(settings.r2AccountId)) throw new StorageValidationError("Invalid R2 account ID.");
    endpoint = settings.r2Endpoint?.replace(/\/+$/, "") || `https://${settings.r2AccountId}.r2.cloudflarestorage.com`;
    const expected = new RegExp(`^https://${settings.r2AccountId}(?:\\.(?:eu|fedramp))?\\.r2\\.cloudflarestorage\\.com$`, "i");
    if (!expected.test(endpoint)) throw new StorageValidationError("R2 endpoint must match the configured account.");
  }
  const prefix = (r2 ? settings.r2Prefix : settings.s3Prefix)?.replace(/\/+$/, "") || "";
  if (prefix) safeFolder(prefix);
  return { bucket, region, endpoint, base: httpsBase(base), prefix, encryptedAccess, encryptedSecret, credentials };
}
export function remoteClient(config: ReturnType<typeof remoteConfiguration>, directUpload = false) {
  return new S3Client({ region: config.region, endpoint: config.endpoint, credentials: config.credentials ?? {
    accessKeyId: decryptStorageSecret(config.encryptedAccess!), secretAccessKey: decryptStorageSecret(config.encryptedSecret!),
  }, ...(directUpload ? { requestChecksumCalculation: "WHEN_REQUIRED" as const } : {}), maxAttempts: 2, requestHandler: { connectionTimeout: 5000, requestTimeout: 15000 } });
}
async function localPath(key: string) {
  if (!/^uploads\/[a-zA-Z0-9_/-]+\.[a-z0-9]+$/.test(key) || key.includes("..")) throw new StorageValidationError("Invalid stored upload key.");
  const publicRoot = await realpath(path.join(process.cwd(), "public"));
  const root = path.join(publicRoot, "uploads");
  await mkdir(root, { recursive: true });
  if (await realpath(root) !== root) throw new StorageValidationError("Local upload directory cannot be a symbolic link.");
  const filename = path.join(publicRoot, ...key.split("/"));
  await mkdir(path.dirname(filename), { recursive: true });
  const parent = await realpath(path.dirname(filename));
  if (parent !== root && !parent.startsWith(root + path.sep)) throw new StorageValidationError("Invalid local upload directory.");
  return filename;
}
export async function testStorageConnection(settings: StorageSettings | null) {
  const provider = settings?.activeProvider ?? "LOCAL";
  if (provider === "LOCAL") {
    const directory = path.dirname(await localPath("uploads/general/connection-check.txt"));
    await access(directory, constants.R_OK | constants.W_OK); return;
  }
  const config = remoteConfiguration(settings!, provider), client = remoteClient(config);
  try { await client.send(new HeadBucketCommand({ Bucket: config.bucket })); } finally { client.destroy(); }
}
async function put(settings: StorageSettings | null, key: string, bytes: Buffer, mime: string): Promise<StorageResult> {
  const provider = settings?.activeProvider ?? "LOCAL";
  if (provider === "LOCAL") {
    await writeFile(await localPath(key), bytes, { flag: "wx" });
    return { provider, key, url: `/${key}`, filename: path.basename(key) };
  }
  const config = remoteConfiguration(settings!, provider);
  const remoteKey = config.prefix ? `${config.prefix}/${key}` : key;
  const client = remoteClient(config);
  try { await client.send(new PutObjectCommand({ Bucket: config.bucket, Key: remoteKey, Body: bytes, ContentType: mime, CacheControl: "public, max-age=31536000, immutable" })); }
  finally { client.destroy(); }
  return { provider, key: remoteKey, url: publicUrl(config.base, remoteKey), filename: path.basename(key), bucket: config.bucket, endpoint: config.endpoint ?? "aws" };
}
// Trusted upload rollback only. User-facing deletion must first verify references and stored origin metadata.
async function rollback(settings: StorageSettings | null, stored: StorageResult) {
  if (stored.provider === "LOCAL") { await unlink(await localPath(stored.key)); return; }
  const config = remoteConfiguration(settings!, stored.provider), client = remoteClient(config);
  try { await client.send(new DeleteObjectCommand({ Bucket: config.bucket, Key: stored.key })); } finally { client.destroy(); }
}
export async function uploadImage(file: File, folder: string, settings: StorageSettings | null) {
  safeFolder(folder);
  const maxMb = Math.min(100, Math.max(1, settings?.maxImageUploadMb ?? 20));
  if (!file.size || file.size > maxMb * 1024 * 1024) throw new StorageValidationError(`Image must be between 1 byte and ${maxMb}MB.`);
  if (!["image/jpeg", "image/png", "image/webp", "image/avif"].includes(file.type)) throw new StorageValidationError("Unsupported image format.");
  const bytes = Buffer.from(await file.arrayBuffer());
  let metadata;
  try {
    const image = sharp(bytes, { limitInputPixels: 100_000_000, failOn: "warning" });
    metadata = await image.metadata();
    await image.resize(1, 1).toBuffer();
  }
  catch { throw new StorageValidationError("Invalid image contents."); }
  const format = metadata.format && formats[metadata.format];
  if (!format || format.mime !== file.type || (format.mime === "image/avif" && metadata.compression !== "av1")) throw new StorageValidationError("Image contents do not match an allowed MIME type.");
  if (Array.isArray(settings?.allowedImageFormats) && settings.allowedImageFormats.length) {
    const allowed = settings.allowedImageFormats.map(value => String(value).toLowerCase());
    if (![format.mime, format.extension, metadata.format].some(value => allowed.includes(value!))) throw new StorageValidationError("This image format is disabled in Storage Settings.");
  }
  const stored = await put(settings, objectKey(folder, format.extension), bytes, format.mime);
  try {
    return await prisma.media.create({ data: {
      filename: stored.filename, originalName: file.name.replace(/[\x00-\x1f\x7f]/g, "").slice(0, 255),
      mediaType: "IMAGE", url: stored.url, storageProvider: stored.provider, storagePath: stored.key,
      mimeType: format.mime, fileSize: file.size, width: metadata.width, height: metadata.height,
      metadata: { folder, ...(stored.bucket ? { bucket: stored.bucket, endpoint: stored.endpoint! } : {}) },
    } });
  } catch {
    try { await rollback(settings, stored); } catch { /* Do not log storage credentials or details. */ }
    throw new Error("Media record could not be saved.");
  }
}
