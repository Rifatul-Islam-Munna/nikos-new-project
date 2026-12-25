import { randomUUID } from "node:crypto";

export class StorageValidationError extends Error {}
export function safeFolder(value: string) {
  if (value.length > 160 || !/^[a-zA-Z0-9_-]+(?:\/[a-zA-Z0-9_-]+)*$/.test(value)) throw new StorageValidationError("Invalid upload folder.");
  return value;
}
export function objectKey(folder: string, extension: string) {
  return `uploads/${safeFolder(folder)}/${randomUUID()}.${extension}`;
}
export function publicUrl(base: string, key: string) {
  return `${base.replace(/\/+$/, "")}/${key.split("/").map(encodeURIComponent).join("/")}`;
}
export function httpsBase(value: string) {
  try {
    const url = new URL(value);
    if (url.protocol !== "https:" || url.username || url.password || url.search || url.hash) throw new Error();
    return url.toString().replace(/\/+$/, "");
  } catch { throw new StorageValidationError("A valid HTTPS public base URL is required."); }
}
