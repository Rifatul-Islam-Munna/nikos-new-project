"use server";

import { revalidatePath } from "next/cache";
import { getCurrentAdmin } from "@/lib/admin-auth";
import prisma from "@/lib/prisma";
import { getWhatsAppSettings } from "@/lib/whatsapp-data";
import { whatsappNumber, type WhatsAppSettings } from "@/lib/whatsapp";

export async function loadWhatsAppSettings() {
  if (!(await getCurrentAdmin())) throw new Error("Unauthorized.");
  return getWhatsAppSettings();
}
export async function saveWhatsAppSettings(input: WhatsAppSettings) {
  if (!(await getCurrentAdmin())) return { success: false, message: "Unauthorized." };
  if (!input || typeof input.enabled !== "boolean" || typeof input.floatingEnabled !== "boolean" || typeof input.number !== "string" || input.number.length > 80 || typeof input.message !== "string" || input.message.length > 2000 || (input.number.trim() && !whatsappNumber(input.number)) || (input.enabled && !whatsappNumber(input.number))) return { success: false, message: "Enter a valid international WhatsApp number with country code (7–15 digits). Message limit: 2,000 characters." };
  try {
    await prisma.$transaction(async tx => {
      const row = await tx.integrationSetting.findUnique({ where: { id: "integrations" }, select: { extraSettings: true } });
      const extra = row?.extraSettings && typeof row.extraSettings === "object" && !Array.isArray(row.extraSettings) ? row.extraSettings : {};
      const data = { whatsappEnabled: input.enabled, whatsappNumber: whatsappNumber(input.number) || null, whatsappMessage: input.message.trim(), whatsappPosition: "bottom-left", extraSettings: { ...extra, whatsappFloatingEnabled: input.floatingEnabled } };
      await tx.integrationSetting.upsert({ where: { id: "integrations" }, create: { id: "integrations", ...data }, update: data });
    });
    revalidatePath("/", "layout");
    revalidatePath("/admin/settings/integrations");
    return { success: true, message: "WhatsApp settings saved." };
  } catch { return { success: false, message: "WhatsApp settings could not be saved." }; }
}
