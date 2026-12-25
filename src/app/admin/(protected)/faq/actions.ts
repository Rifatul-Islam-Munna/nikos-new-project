"use server";
import prisma from "@/lib/prisma";
import { getCurrentAdmin } from "@/lib/admin-auth";
import { revalidatePath } from "next/cache";
import { Prisma } from "@/generated/prisma/client";

type Status = "PUBLISHED" | "DRAFT" | "ARCHIVED";
export type FaqInput = { id?: string; question: string; answer: string; categoryId: string; sortOrder: string; status: string };
export type FaqCategoryInput = { id?: string; name: string; slug: string; sortOrder: string; status: string };
const validOrder = (value: unknown) => typeof value === "string" && /^-?\d+$/.test(value) && Number.isSafeInteger(Number(value)) && Number(value) >= -2147483648 && Number(value) <= 2147483647;
const validStatus = (value: unknown) => typeof value === "string" && ["PUBLISHED", "DRAFT", "ARCHIVED"].includes(value);
function refreshFaq() {
  revalidatePath("/faq"); revalidatePath("/admin/faq"); revalidatePath("/admin/pages/faq");
}
export async function saveFaq(data: FaqInput) {
  if (!(await getCurrentAdmin())) return { success: false, message: "Unauthorized." };
  if (!data || [data.question, data.answer, data.categoryId].some(value => typeof value !== "string") || (data.id !== undefined && typeof data.id !== "string") || !validOrder(data.sortOrder) || !validStatus(data.status)) return { success: false, message: "Invalid FAQ fields, order or status." };
  if (!data.question.trim() || !data.answer.trim()) return { success: false, message: "Question and answer are required." };
  if (data.id && !(await prisma.faq.findUnique({ where: { id: data.id } }))) return { success: false, message: "FAQ not found." };
  if (data.categoryId && !(await prisma.faqCategory.findUnique({ where: { id: data.categoryId } }))) return { success: false, message: "Category not found." };
  const fields = { question: data.question.trim(), answer: data.answer.trim(), categoryId: data.categoryId || null, sortOrder: Number(data.sortOrder), status: data.status as Status };
  const item = data.id ? await prisma.faq.update({ where: { id: data.id }, data: fields }) : await prisma.faq.create({ data: fields });
  refreshFaq(); return { success: true, message: "FAQ saved successfully.", id: item.id };
}
export async function archiveFaq(id: string) {
  if (!(await getCurrentAdmin())) return { success: false, message: "Unauthorized." };
  if (typeof id !== "string" || !(await prisma.faq.findUnique({ where: { id } }))) return { success: false, message: "FAQ not found." };
  await prisma.faq.update({ where: { id }, data: { status: "ARCHIVED" } });
  refreshFaq(); return { success: true, message: "FAQ archived. Its data is retained." };
}
export async function moveFaq(id: string, direction: "up" | "down") {
  if (!(await getCurrentAdmin())) return { success: false, message: "Unauthorized." };
  if (typeof id !== "string" || !["up", "down"].includes(direction)) return { success: false, message: "Invalid move." };
  const result = await prisma.$transaction(async tx => {
    const items = await tx.faq.findMany({ where: { status: { not: "ARCHIVED" } }, orderBy: [{ sortOrder: "asc" }, { id: "asc" }], select: { id: true, sortOrder: true } });
    const index = items.findIndex(item => item.id === id);
    const item = items[index], target = items[index + (direction === "up" ? -1 : 1)];
    if (!item || !target) return { success: false, message: "No adjacent FAQ to move past." };
    if (item.sortOrder === target.sortOrder) return { success: false, message: "These FAQs have the same order. Edit Sort Order to choose distinct values." };
    await tx.faq.update({ where: { id: item.id }, data: { sortOrder: target.sortOrder } });
    await tx.faq.update({ where: { id: target.id }, data: { sortOrder: item.sortOrder } });
    return { success: true, message: "FAQ order saved." };
  });
  refreshFaq(); return result;
}
export async function saveFaqCategory(data: FaqCategoryInput) {
  if (!(await getCurrentAdmin())) return { success: false, message: "Unauthorized." };
  if (!data || typeof data.name !== "string" || typeof data.slug !== "string" || (data.id !== undefined && typeof data.id !== "string") || !data.name.trim() || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(data.slug) || !validOrder(data.sortOrder) || !validStatus(data.status)) return { success: false, message: "Name, lowercase slug, valid order and status are required." };
  if (data.id && !(await prisma.faqCategory.findUnique({ where: { id: data.id } }))) return { success: false, message: "Category not found." };
  const duplicate = await prisma.faqCategory.findFirst({ where: { name: { equals: data.name.trim(), mode: "insensitive" }, ...(data.id ? { id: { not: data.id } } : {}) } });
  if (duplicate) return { success: false, message: "A category with this name already exists." };
  try {
    const fields = { name: data.name.trim(), slug: data.slug, sortOrder: Number(data.sortOrder), status: data.status as Status };
    const category = data.id ? await prisma.faqCategory.update({ where: { id: data.id }, data: fields }) : await prisma.faqCategory.create({ data: fields });
    refreshFaq(); return { success: true, message: "Category saved successfully.", id: category.id };
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") return { success: false, message: "This category slug is already in use." };
    throw error;
  }
}
export async function archiveFaqCategory(id: string) {
  if (!(await getCurrentAdmin())) return { success: false, message: "Unauthorized." };
  if (typeof id !== "string" || !(await prisma.faqCategory.findUnique({ where: { id } }))) return { success: false, message: "Category not found." };
  if (await prisma.faq.count({ where: { categoryId: id, status: { not: "ARCHIVED" } } })) return { success: false, message: "Reassign or archive this category's FAQs before archiving it." };
  await prisma.faqCategory.update({ where: { id }, data: { status: "ARCHIVED" } });
  refreshFaq(); return { success: true, message: "Category archived. Its data is retained." };
}
