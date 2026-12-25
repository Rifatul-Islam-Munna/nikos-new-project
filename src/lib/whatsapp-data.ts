import "server-only";
import { cache } from "react";
import prisma from "@/lib/prisma";
import type { WhatsAppSettings } from "./whatsapp";

export const getWhatsAppSettings = cache(async (): Promise<WhatsAppSettings> => {
  const row = await prisma.integrationSetting.findUnique({ where: { id: "integrations" }, select: {
    whatsappEnabled: true, whatsappNumber: true, whatsappMessage: true, extraSettings: true,
  } });
  const extra = row?.extraSettings;
  return { enabled: row?.whatsappEnabled ?? false, number: row?.whatsappNumber ?? "", message: row?.whatsappMessage ?? "",
    floatingEnabled: !!extra && typeof extra === "object" && !Array.isArray(extra) && extra.whatsappFloatingEnabled === true };
});
