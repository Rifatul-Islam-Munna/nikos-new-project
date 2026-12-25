import "server-only";
import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";

function key() {
  const value = process.env.STORAGE_ENCRYPTION_KEY;
  if (!value || !/^[a-f\d]{64}$/i.test(value)) throw new Error("Storage encryption is not configured.");
  return Buffer.from(value, "hex");
}
export function storageEncryptionReady() { try { key(); return true; } catch { return false; } }
export function encryptStorageSecret(value: string) {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key(), iv);
  const encrypted = Buffer.concat([cipher.update(value, "utf8"), cipher.final()]);
  return ["v1", iv.toString("base64"), cipher.getAuthTag().toString("base64"), encrypted.toString("base64")].join(":");
}
export function decryptStorageSecret(value: string) {
  const [version, iv, tag, encrypted, ...extra] = value.split(":");
  if (version !== "v1" || !iv || !tag || !encrypted || extra.length) throw new Error("Stored storage credentials require replacement.");
  const decipher = createDecipheriv("aes-256-gcm", key(), Buffer.from(iv, "base64"));
  decipher.setAuthTag(Buffer.from(tag, "base64"));
  return Buffer.concat([decipher.update(Buffer.from(encrypted, "base64")), decipher.final()]).toString("utf8");
}
