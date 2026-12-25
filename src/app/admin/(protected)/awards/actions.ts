"use server";

import { revalidatePath } from "next/cache";
import { Prisma } from "@/generated/prisma/client";
import { getCurrentAdmin } from "@/lib/admin-auth";
import prisma from "@/lib/prisma";

const path = "/admin/awards";
const active = { status: { not: "ARCHIVED" as const } };
const order = [{ sortOrder: "asc" }, { id: "asc" }] satisfies Prisma.AwardOrderByWithRelationInput[];
const validId = (id: unknown): id is string => typeof id === "string" && id.length > 0 && id.length <= 128;
const failure = (message: string) => ({ success: false as const, message });

function safeAwardUrl(value: string, image = false) {
  if (/[\s\\<>\x00-\x1f\x7f]/.test(value)) return false;
  if (image && /^\/(?!\/)/.test(value)) return !/(?:^|\/)(?:\.|%2e){1,2}(?:\/|$)/i.test(value.split(/[?#]/)[0]);
  const parsed = URL.parse(value);
  return /^https?:\/\//i.test(value) && !!parsed && !parsed.username && !parsed.password &&
    (parsed.protocol === "https:" || (!image && parsed.protocol === "http:"));
}
export async function listAwards() {
  if (!(await getCurrentAdmin())) throw new Error("Unauthorized.");
  return prisma.award.findMany({ where: active, orderBy: order });
}

export async function saveAward(id: string | null, form: FormData) {
  if (!(await getCurrentAdmin())) return failure("Unauthorized.");
  if (!(form instanceof FormData) || (id !== null && !validId(id))) return failure("Invalid award.");
  const limits = { name: 160, year: 4, logoUrl: 2048, logoAlt: 500, websiteUrl: 2048, linkTarget: 12, noFollow: 3, featured: 3, sortOrder: 12, status: 12 };
  const values: Record<string, string> = {};
  for (const [key, max] of Object.entries(limits)) {
    const input = form.getAll(key);
    const value = input[0] ?? "";
    if (input.length > 1 || typeof value !== "string" || value.length > max || value.includes("\0")) return failure("Invalid award fields.");
    values[key] = value.trim();
  }
  const { name, year, logoUrl, logoAlt, websiteUrl, linkTarget, noFollow, status, sortOrder, featured } = values;
  if (!name) return failure("Award name is required.");
  if (year && (!/^\d{4}$/.test(year) || Number(year) < 1000 || Number(year) > 9999)) return failure("Enter a four-digit year.");
  if ((status !== "DRAFT" && status !== "PUBLISHED") || !/^-?\d+$/.test(sortOrder) ||
      Number(sortOrder) < -2147483648 || Number(sortOrder) > 2147483647 ||
      (linkTarget !== "NEW_TAB" && linkTarget !== "SAME_TAB") ||
      [featured, noFollow].some(flag => flag !== "" && flag !== "on")) return failure("Invalid status, order, link target or checkbox value.");
  if (logoUrl && !safeAwardUrl(logoUrl, true)) return failure("Use a site image path or an HTTPS logo URL.");
  if (websiteUrl && !safeAwardUrl(websiteUrl)) return failure("Use a valid HTTP or HTTPS award website URL.");
  const data = {
    name, year: year || null, logoUrl: logoUrl || null, logoAlt: logoAlt || null, websiteUrl: websiteUrl || null,
    linkTarget, noFollow: noFollow === "on", status, sortOrder: Number(sortOrder), featured: featured === "on",
  } as const;
  try {
    if (id !== null) {
      const { count } = await prisma.award.updateMany({ where: { id, ...active }, data });
      if (!count) return failure("Active award not found.");
    } else {
      const created = await prisma.award.create({ data, select: { id: true } });
      id = created.id;
    }
    revalidatePath(path);
    return { success: true as const, message: "Award saved.", id };
  } catch { return failure("Could not save the award."); }
}

export async function archiveAward(id: string) {
  if (!(await getCurrentAdmin())) return failure("Unauthorized.");
  if (!validId(id)) return failure("Invalid award ID.");
  try {
    const { count } = await prisma.award.updateMany({ where: { id, ...active }, data: { status: "ARCHIVED" } });
    if (!count) return failure("Active award not found.");
    revalidatePath(path);
    return { success: true as const, message: "Award archived." };
  } catch { return failure("Could not archive the award."); }
}

export async function moveAward(id: string, direction: "up" | "down") {
  if (!(await getCurrentAdmin())) return failure("Unauthorized.");
  if (!validId(id) || (direction !== "up" && direction !== "down")) return failure("Invalid award move.");
  try {
    const result = await prisma.$transaction(async tx => {
      const rows = await tx.award.findMany({ where: active, orderBy: order, select: { id: true, sortOrder: true } });
      const index = rows.findIndex(row => row.id === id);
      const adjacent = index + (direction === "up" ? -1 : 1);
      if (index < 0 || !rows[adjacent]) return failure("No adjacent award to move past.");
      [rows[index], rows[adjacent]] = [rows[adjacent], rows[index]];
      // Equal sort values must not undo the move when the list is read again.
      for (const [position, row] of rows.entries()) {
        const sortOrder = position + 1;
        if (row.sortOrder !== sortOrder) await tx.award.update({ where: { id: row.id }, data: { sortOrder } });
      }
      return { success: true as const, message: "Award order saved." };
    }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
    if (result.success) revalidatePath(path);
    return result;
  } catch { return failure("Could not save the order. Refresh the list and try again."); }
}
