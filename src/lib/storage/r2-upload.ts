import "server-only";
import { createHash, createHmac, randomUUID, timingSafeEqual } from "node:crypto";
import { HeadObjectCommand, PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import prisma from "@/lib/prisma";
import { remoteClient, remoteConfiguration, storageSettings, type StorageSettings } from "@/lib/storage";
import { httpsBase, publicUrl, safeFolder, StorageValidationError } from "./validation";

const uploadSeconds = 180;
const extensions = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/avif": "avif" } as const;
type Mime = keyof typeof extensions;
type Ticket = { id: string; admin: string; key: string; mime: Mime; size: number; folder: string; name: string; origin: string; exp: number };

function mac(value: string) {
  const key = process.env.ADMIN_SESSION_SECRET;
  if (!key) throw new Error("Upload signing unavailable.");
  return createHmac("sha256", key).update("nikos:r2-upload:v1:").update(value).digest();
}
function sign(ticket: Ticket) {
  const value = Buffer.from(JSON.stringify(ticket)).toString("base64url");
  return value + "." + mac(value).toString("base64url");
}
function verify(value: unknown, admin: string): Ticket {
  const invalid = new StorageValidationError("Invalid or expired upload ticket. Start a new upload.");
  if (typeof value !== "string" || !/^[\w-]{1,4000}\.[\w-]{43}$/.test(value)) throw invalid;
  const [payload, signature] = value.split(".");
  if (!timingSafeEqual(mac(payload), Buffer.from(signature, "base64url"))) throw invalid;
  const ticket = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as Ticket;
  if (ticket.admin !== admin || ticket.exp <= Date.now()) throw invalid;
  return ticket;
}
export async function uploadJson(request: Request): Promise<Record<string, unknown>> {
  const reader = request.body?.getReader();
  if (!reader) throw new StorageValidationError("Upload metadata is required.");
  const chunks: Buffer[] = [];
  let total = 0;
  try {
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > 8192) {
        await reader.cancel();
        throw new Error();
      }
      chunks.push(Buffer.from(value));
    }
    const input = JSON.parse(Buffer.concat(chunks).toString("utf8"));
    if (!input || typeof input !== "object" || Array.isArray(input)) throw new Error();
    return input;
  } catch {
    throw new StorageValidationError("Invalid upload metadata.");
  } finally { reader.releaseLock(); }
}
function configuration(settings: StorageSettings) {
  const config = remoteConfiguration(settings, "R2");
  const base = httpsBase(settings.r2PublicUrl ?? "");
  const origin = createHash("sha256").update(JSON.stringify([config.endpoint, config.bucket, base, config.prefix])).digest("hex");
  return { config, base, origin };
}
function validateImage(settings: StorageSettings, mime: unknown, size: unknown) {
  if (typeof mime !== "string" || !Object.hasOwn(extensions, mime)) throw new StorageValidationError("Unsupported image format.");
  const maxMb = Math.min(100, Math.max(1, settings.maxImageUploadMb ?? 20));
  if (typeof size !== "number" || !Number.isSafeInteger(size) || size < 1 || size > maxMb * 1024 * 1024) {
    throw new StorageValidationError(`Image must be between 1 byte and ${maxMb}MB.`);
  }
  const extension = extensions[mime as Mime];
  if (Array.isArray(settings.allowedImageFormats) && settings.allowedImageFormats.length) {
    const allowed = settings.allowedImageFormats.map(value => String(value).toLowerCase());
    if (![mime, extension, ...(extension === "jpg" ? ["jpeg"] : extension === "avif" ? ["heif"] : [])].some(value => allowed.includes(value))) {
      throw new StorageValidationError("This image format is disabled in Storage Settings.");
    }
  }
  return { mime: mime as Mime, size, extension };
}
export async function issueR2Upload(admin: string, settings: StorageSettings, request: Request) {
  const input = await uploadJson(request);
  const { mime, size, extension } = validateImage(settings, input.mimeType, input.size);
  const folder = safeFolder(typeof input.folder === "string" ? input.folder : "");
  const name = typeof input.name === "string" ? input.name.replace(/[\x00-\x1f\x7f]/g, "").slice(0, 255) : "";
  const { config, origin } = configuration(settings);
  const id = randomUUID();
  const month = new Date().toISOString().slice(0, 7).replace("-", "/");
  const key = [config.prefix, `uploads/${month}/${id}.${extension}`].filter(Boolean).join("/");
  const ticket = sign({ id, admin, key, mime, size, folder, name, origin, exp: Date.now() + 15 * 60_000 });
  const client = remoteClient(config, true);
  try {
    const url = await getSignedUrl(client, new PutObjectCommand({
      Bucket: config.bucket, Key: key, ContentType: mime, ContentLength: size, IfNoneMatch: "*",
    }), { expiresIn: uploadSeconds, signableHeaders: new Set(["content-type", "content-length", "if-none-match"]) });
    // Fail closed if a future SDK change drops a required constraint.
    const signed = new URL(url).searchParams.get("X-Amz-SignedHeaders")?.split(";") ?? [];
    if (["content-type", "content-length", "if-none-match"].some(header => !signed.includes(header))) throw new Error("Incomplete PUT signature.");
    return { uploadUrl: url, ticket };
  } finally { client.destroy(); }
}
export async function finalizeR2Upload(admin: string, value: unknown) {
  const ticket = verify(value, admin);
  const settings = await storageSettings();
  if (settings?.activeProvider !== "R2") throw new StorageValidationError("Storage provider changed. Start a new upload.");
  const { config, base, origin } = configuration(settings);
  if (origin !== ticket.origin) throw new StorageValidationError("R2 destination changed. Start a new upload.");
  validateImage(settings, ticket.mime, ticket.size);
  const client = remoteClient(config);
  try {
    const object = await client.send(new HeadObjectCommand({ Bucket: config.bucket, Key: ticket.key }));
    if (object.ContentLength !== ticket.size || object.ContentType !== ticket.mime || object.ContentEncoding) {
      throw new StorageValidationError("The uploaded object does not match the authorized image.");
    }
  } finally { client.destroy(); }
  // The issued UUID is the Media primary key, making duplicate finalize requests idempotent.
  const media = await prisma.media.upsert({
    where: { id: ticket.id },
    update: {},
    create: {
      id: ticket.id, filename: ticket.key.split("/").at(-1)!, originalName: ticket.name,
      url: publicUrl(base, ticket.key), storageProvider: "R2", mediaType: "IMAGE",
      storagePath: ticket.key, mimeType: ticket.mime, fileSize: ticket.size,
      metadata: { folder: ticket.folder, bucket: config.bucket, endpoint: config.endpoint! },
    },
    select: { id: true, url: true },
  });
  return { mediaId: media.id, url: media.url };
}
