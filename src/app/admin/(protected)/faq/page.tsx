import prisma from "@/lib/prisma";
import FaqEditor from "@/components/admin/pages/FaqEditor";
export default async function AdminFaqPage() {
  const [items, categories] = await Promise.all([
    prisma.faq.findMany({ include: { category: true }, orderBy: [{ sortOrder: "asc" }, { id: "asc" }] }),
    prisma.faqCategory.findMany({ orderBy: [{ sortOrder: "asc" }, { id: "asc" }] }),
  ]);
  const status = (value: string) => (value[0] + value.slice(1).toLowerCase()) as "Published" | "Draft" | "Archived";
  return <FaqEditor initialFaqs={items.map(item => ({ id: item.id, question: item.question, answer: item.answer, categoryId: item.categoryId ?? "", category: item.category?.name ?? "Uncategorized", sortOrder: item.sortOrder, status: status(item.status) }))} categories={categories.map(item => ({ id: item.id, name: item.name, slug: item.slug, sortOrder: item.sortOrder, status: status(item.status) }))} />;
}
