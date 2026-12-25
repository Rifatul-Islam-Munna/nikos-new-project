import "server-only";
import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";
function encryptionKey() {
  const value=process.env.SMTP_ENCRYPTION_KEY;
  if (!value || !/^[a-f\d]{64}$/i.test(value)) throw new Error("SMTP encryption is not configured.");
  return Buffer.from(value,"hex");
}
export function emailEncryptionReady() { try { encryptionKey();return true; } catch {return false;} }
export function encryptEmailPassword(password:string) {
  const iv=randomBytes(12), cipher=createCipheriv("aes-256-gcm",encryptionKey(),iv);
  const ciphertext=Buffer.concat([cipher.update(password,"utf8"),cipher.final()]);
  return ["v1",iv.toString("base64"),cipher.getAuthTag().toString("base64"),ciphertext.toString("base64")].join(":");
}
export function decryptEmailPassword(value:string) {
  const [version,iv,tag,ciphertext,...extra]=value.split(":");
  if(version!=="v1" || !iv || !tag || !ciphertext || extra.length) throw new Error("Stored SMTP password requires replacement.");
  const decipher=createDecipheriv("aes-256-gcm",encryptionKey(),Buffer.from(iv,"base64"));
  decipher.setAuthTag(Buffer.from(tag,"base64"));
  return Buffer.concat([decipher.update(Buffer.from(ciphertext,"base64")),decipher.final()]).toString("utf8");
}
