"use server";

import { revalidatePath } from "next/cache";
import { Prisma } from "@/generated/prisma/client";
import { getCurrentAdmin } from "@/lib/admin-auth";
import prisma from "@/lib/prisma";

const path = "/admin/testimonials";
const active = { status: { not: "ARCHIVED" as const } };
const order = [{ sortOrder: "asc" }, { id: "asc" }] satisfies Prisma.TestimonialOrderByWithRelationInput[];
const validId = (id: unknown): id is string => typeof id === "string" && id.length > 0 && id.length <= 128;
const failure = (message: string) => ({ success: false as const, message });

export async function listTestimonials() {
  if (!(await getCurrentAdmin())) throw new Error("Unauthorized.");
  return prisma.testimonial.findMany({ where: active, orderBy: order });
}

export async function saveTestimonial(id: string | null, form: FormData) {
  if (!(await getCurrentAdmin())) return failure("Unauthorized.");
  if (!(form instanceof FormData) || (id !== null && !validId(id))) return failure("Invalid testimonial.");
  const limits = { clientName: 160, location: 300, testimonial: 10000, imageUrl: 2048, imageAlt: 500, sortOrder: 12, status: 12, featured: 3 };
  const values: Record<string, string> = {};
  for (const [key, max] of Object.entries(limits)) {
    const input = form.getAll(key);
    const value = input[0] ?? "";
    if (input.length > 1 || typeof value !== "string" || value.length > max || value.includes("\0")) return failure("Invalid testimonial fields.");
    values[key] = value.trim();
  }
  const { clientName, location, testimonial, imageUrl, imageAlt, status, sortOrder, featured } = values;
  if (!clientName || !testimonial) return failure("Client name and testimonial are required.");
  if ((status !== "DRAFT" && status !== "PUBLISHED") || !/^-?\d+$/.test(sortOrder) ||
      Number(sortOrder) < -2147483648 || Number(sortOrder) > 2147483647 ||
      (featured !== "" && featured !== "on")) return failure("Invalid status, order or featured flag.");
  if (imageUrl) {
    const parsed = URL.parse(imageUrl);
    const local = /^\/(?!\/)/.test(imageUrl) && !/(?:^|\/)\.{1,2}(?:\/|$)/.test(imageUrl);
    const remote = parsed?.protocol === "https:" && !parsed.username && !parsed.password;
    if (/[\s\\<>\x00-\x1f\x7f]/.test(imageUrl) || (!local && !remote)) return failure("Use a site image path or an HTTPS image URL.");
  }
  const data = {
    clientName, testimonial, location: location || null, imageUrl: imageUrl || null, imageAlt: imageAlt || null,
    status, sortOrder: Number(sortOrder), featured: featured === "on",
  } as const;
  try {
    if (id !== null) {
      const { count } = await prisma.testimonial.updateMany({ where: { id, ...active }, data });
      if (!count) return failure("Active testimonial not found.");
    } else {
      const created = await prisma.testimonial.create({ data, select: { id: true } });
      id = created.id;
    }
    revalidatePath(path);
    return { success: true as const, message: "Testimonial saved.", id };
  } catch { return failure("Could not save the testimonial."); }
}

export async function archiveTestimonial(id: string) {
  if (!(await getCurrentAdmin())) return failure("Unauthorized.");
  if (!validId(id)) return failure("Invalid testimonial ID.");
  try {
    const { count } = await prisma.testimonial.updateMany({ where: { id, ...active }, data: { status: "ARCHIVED" } });
    if (!count) return failure("Active testimonial not found.");
    revalidatePath(path);
    return { success: true as const, message: "Testimonial archived." };
  } catch { return failure("Could not archive the testimonial."); }
}

export async function moveTestimonial(id: string, direction: "up" | "down") {
  if (!(await getCurrentAdmin())) return failure("Unauthorized.");
  if (!validId(id) || (direction !== "up" && direction !== "down")) return failure("Invalid testimonial move.");
  try {
    const result = await prisma.$transaction(async tx => {
      const rows = await tx.testimonial.findMany({ where: active, orderBy: order, select: { id: true, sortOrder: true } });
      const index = rows.findIndex(row => row.id === id);
      const adjacent = index + (direction === "up" ? -1 : 1);
      if (index < 0 || !rows[adjacent]) return failure("No adjacent testimonial to move past.");
      [rows[index], rows[adjacent]] = [rows[adjacent], rows[index]];
      // Equal sort values must not undo the move when the list is read again.
      for (const [position, row] of rows.entries()) {
        const sortOrder = position + 1;
        if (row.sortOrder !== sortOrder) await tx.testimonial.update({ where: { id: row.id }, data: { sortOrder } });
      }
      return { success: true as const, message: "Testimonial order saved." };
    }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
    if (result.success) revalidatePath(path);
    return result;
  } catch { return failure("Could not save the order. Refresh the list and try again."); }
}
