import { cache } from "react";
import prisma from "@/lib/prisma";

const publicItemWhere = {
  status: "PUBLISHED" as const,
  OR: [{ categoryId: null }, { category: { status: "PUBLISHED" as const } }],
};

export const getPortfolioListing = cache(async (categorySlug?: string) => {
  const [categories, items, page] = await Promise.all([
    prisma.portfolioCategory.findMany({ where: { status: "PUBLISHED" }, orderBy: [{ sortOrder: "asc" }, { id: "asc" }] }),
    prisma.portfolioItem.findMany({
      where: { ...publicItemWhere, ...(categorySlug ? { category: { slug: categorySlug, status: "PUBLISHED" } } : {}) },
      include: { category: true },
      orderBy: [{ category: { sortOrder: "asc" } }, { sortOrder: "asc" }, { id: "asc" }],
    }),
    prisma.page.findUnique({ where: { key: "portfolio" }, include: { sections: { orderBy: { sortOrder: "asc" } }, seo: true } }),
  ]);
  return { categories, items, page, sections: Object.fromEntries((page?.sections ?? []).map(section => [section.key, (section.content ?? {}) as Record<string, unknown>])) };
});

export const getPortfolioItem = cache(async (slug: string) => prisma.portfolioItem.findFirst({
  where: { ...publicItemWhere, slug },
  include: { category: true, gallery: { orderBy: [{ sortOrder: "asc" }, { id: "asc" }] } },
}));
