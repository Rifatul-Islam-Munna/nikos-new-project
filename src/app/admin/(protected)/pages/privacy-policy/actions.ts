"use server";
import { getCurrentAdmin } from "@/lib/admin-auth";
import { persistLegalPage } from "@/lib/legal-page-data";
import type { LegalEditorData } from "@/lib/legal-page-defaults";
export async function savePrivacyPage(data: LegalEditorData, sectionKey?: string) {
  if (!(await getCurrentAdmin())) return { success: false, message: "Unauthorized." };
  return persistLegalPage("privacy-policy", data, sectionKey);
}
