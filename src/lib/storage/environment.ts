import "server-only";
import { httpsBase, StorageValidationError } from "./validation";

export function environmentR2() {
  const s3Url = process.env.STORAGE_S3_URL?.trim() ?? "";
  const accessKeyId = process.env.STORAGE_ACCESS_KEY?.trim() ?? "";
  const secretAccessKey = process.env.STORAGE_SECRET_KEY?.trim() ?? "";
  const publicBase = process.env.STORAGE_PUBLIC_URL?.trim() ?? "";
  if (![s3Url, accessKeyId, secretAccessKey, publicBase].some(Boolean)) return null;
  if (![s3Url, accessKeyId, secretAccessKey, publicBase].every(Boolean)) {
    throw new StorageValidationError("Set STORAGE_S3_URL, STORAGE_ACCESS_KEY, STORAGE_SECRET_KEY and STORAGE_PUBLIC_URL together.");
  }

  const url = URL.parse(s3Url);
  const account = url?.hostname.match(/^([a-f\d]{32})(?:\.(eu|fedramp))?\.r2\.cloudflarestorage\.com$/i);
  const bucket = url?.pathname.match(/^\/([a-z0-9][a-z0-9-]{1,61}[a-z0-9])\/?$/);
  if (!url || url.protocol !== "https:" || url.port || url.username || url.password ||
      url.search || url.hash || !account || !bucket) {
    throw new StorageValidationError("STORAGE_S3_URL must be an HTTPS R2 endpoint followed by one bucket name.");
  }
  const base = httpsBase(publicBase);
  const publicUrl = new URL(base);
  if (publicUrl.port || publicUrl.hostname.endsWith(".r2.cloudflarestorage.com") ||
      publicUrl.hostname === "r2.cloudflarestorage.com" ||
      !/^[a-z0-9.-]+$/i.test(publicUrl.hostname) || !/^(?:\/[a-z0-9_-]+)*\/?$/i.test(publicUrl.pathname)) {
    throw new StorageValidationError("STORAGE_PUBLIC_URL must be the public HTTPS bucket URL, not its R2 API endpoint.");
  }
  if (/\s/.test(accessKeyId) || /\s/.test(secretAccessKey)) {
    throw new StorageValidationError("R2 credentials must not contain whitespace.");
  }

  return {
    activeProvider: "R2" as const,
    r2AccountId: account[1].toLowerCase(),
    r2Bucket: bucket[1],
    r2Endpoint: url.origin,
    r2PublicUrl: base,
    r2CdnUrl: null,
    r2Prefix: null,
    r2Credentials: { accessKeyId, secretAccessKey },
  };
}
