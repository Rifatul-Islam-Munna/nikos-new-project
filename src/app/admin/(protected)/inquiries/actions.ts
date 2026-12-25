"use server";
import prisma from "@/lib/prisma";
import { getCurrentAdmin } from "@/lib/admin-auth";
import { revalidatePath } from "next/cache";
export async function updateInquiry(id: string, fields: { status?: string; adminNotes?: string }) {
  if (!(await getCurrentAdmin())) return { success: false, message: "Unauthorized." };
  if (typeof id !== "string" || !fields || (fields.status !== undefined && !["NEW", "IN_PROGRESS", "REPLIED", "ARCHIVED"].includes(fields.status)) || (fields.adminNotes !== undefined && (typeof fields.adminNotes !== "string" || fields.adminNotes.length > 10000))) return { success: false, message: "Invalid inquiry update." };
  try {
    await prisma.inquiry.update({ where: { id }, data: { ...(fields.status !== undefined ? { status: fields.status as "NEW" | "IN_PROGRESS" | "REPLIED" | "ARCHIVED" } : {}), ...(fields.adminNotes !== undefined ? { adminNotes: fields.adminNotes.trim() } : {}) } });
    revalidatePath("/admin/inquiries"); return { success: true, message: "Inquiry saved successfully." };
  } catch { return { success: false, message: "Could not save inquiry. Please try again." }; }
}
