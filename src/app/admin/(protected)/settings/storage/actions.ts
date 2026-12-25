"use server";

import { getCurrentAdmin } from "@/lib/admin-auth";
import prisma from "@/lib/prisma";
import { encryptStorageSecret, storageEncryptionReady } from "@/lib/storage-secret";
import { remoteConfiguration, storageSettings, testStorageConnection } from "@/lib/storage";
import { httpsBase } from "@/lib/storage/validation";
import { environmentR2 } from "@/lib/storage/environment";

const select = { activeProvider: true } as const;

export async function loadStorageProvider() {
  if (!(await getCurrentAdmin())) throw new Error("Unauthorized.");
  const settings = await storageSettings();
  return {
    provider: settings?.activeProvider ?? "LOCAL",
    accountId: settings?.r2AccountId ?? "",
    bucketName: settings?.r2Bucket ?? "",
    publicBaseUrl: settings?.r2PublicUrl ?? "",
    accessKeyConfigured: !!(settings?.r2Credentials?.accessKeyId || settings?.r2AccessKeyEncrypted),
    secretConfigured: !!(settings?.r2Credentials?.secretAccessKey || settings?.r2SecretKeyEncrypted),
    environmentManaged: !!settings?.r2Credentials,
  } as const;
}

export async function saveLocalStorageProvider() {
  try {
    if (!(await getCurrentAdmin())) return { success: false, message: "Unauthorized." };
    if (environmentR2()) return { success: false, message: "Storage is managed by environment variables. Remove the four STORAGE_* values to change providers here." };
    const settings = await prisma.storageSetting.upsert({
      where: { id: "storage" },
      update: { activeProvider: "LOCAL" },
      create: { id: "storage", activeProvider: "LOCAL" },
      select,
    });
    return { success: true, provider: settings.activeProvider, message: "LOCAL storage provider saved." };
  } catch {
    return { success: false, message: "Could not save LOCAL storage settings." };
  }
}

export async function saveR2StorageProvider(input: {
  provider: string; accountId: string; accessKeyId: string; secretAccessKey: string;
  bucketName: string; publicBaseUrl: string;
}) {
  const fail = (message: string) => ({ success: false as const, message });
  try {
    if (!(await getCurrentAdmin())) return fail("Unauthorized.");
    if (environmentR2()) return fail("Storage is managed by environment variables. Update the four STORAGE_* values on the server.");
    if (!input || input.provider !== "R2") return fail("Invalid storage provider.");
    const { accountId, accessKeyId, secretAccessKey, bucketName, publicBaseUrl } = input;
    if ([accountId, accessKeyId, secretAccessKey, bucketName, publicBaseUrl].some(value => typeof value !== "string" || value.length > 2048)) {
      return fail("Invalid R2 settings.");
    }
    const account = accountId.trim().toLowerCase(), bucket = bucketName.trim();
    const access = accessKeyId.trim(), secret = secretAccessKey.trim();
    if (!/^[a-f0-9]{32}$/.test(account) || !/^[a-z0-9](?:[a-z0-9-]{1,61})[a-z0-9]$/.test(bucket)) {
      return fail("Enter a valid R2 account ID and bucket name.");
    }
    let base: string;
    try { base = httpsBase(publicBaseUrl.trim()); }
    catch { return fail("Enter a valid HTTPS public base URL."); }
    const baseHost = new URL(base).hostname;
    if (baseHost === "r2.cloudflarestorage.com" || baseHost.endsWith(".r2.cloudflarestorage.com")) {
      return fail("Use the bucket's public URL, not its R2 API endpoint.");
    }
    if (!storageEncryptionReady()) return fail("Storage encryption is not configured.");

    const saved = await storageSettings();
    if ((!access && !saved?.r2AccessKeyEncrypted) || (!secret && !saved?.r2SecretKeyEncrypted)) {
      return fail("Enter an R2 access key ID and secret access key.");
    }
    if (saved?.r2AccountId && saved.r2AccountId.toLowerCase() !== account && (!access || !secret)) {
      return fail("Enter both credentials when changing the R2 account.");
    }
    const data = {
      activeProvider: "R2" as const,
      r2AccountId: account,
      r2Bucket: bucket,
      r2PublicUrl: base,
      r2Endpoint: `https://${account}.r2.cloudflarestorage.com`,
      ...(access ? { r2AccessKeyEncrypted: encryptStorageSecret(access) } : {}),
      ...(secret ? { r2SecretKeyEncrypted: encryptStorageSecret(secret) } : {}),
    };
    await prisma.storageSetting.upsert({
      where: { id: "storage" }, update: data, create: { id: "storage", ...data }, select,
    });
    return { success: true as const, message: "R2 storage provider and settings saved." };
  } catch {
    return fail("Could not save R2 storage settings.");
  }
}

export async function testSavedR2Connection() {
  try {
    if (!(await getCurrentAdmin())) return { success: false, message: "Unauthorized." };
    const settings = await storageSettings();
    if (!settings?.r2Credentials && !storageEncryptionReady()) return { success: false, message: "Storage encryption is not configured." };
    if (!settings?.r2AccountId || !settings.r2Bucket || !settings.r2PublicUrl ||
        (!settings.r2Credentials && (!settings.r2AccessKeyEncrypted || !settings.r2SecretKeyEncrypted))) {
      return { success: false, message: "Save a complete R2 configuration before testing." };
    }
    remoteConfiguration(settings, "R2");
    await testStorageConnection({ ...settings, activeProvider: "R2" });
    return { success: true, message: "R2 bucket connection verified." };
  } catch {
    return { success: false, message: "R2 connection failed. Check the saved settings, encryption key and bucket permissions." };
  }
}
