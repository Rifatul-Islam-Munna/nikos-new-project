import { cache } from "react";
import prisma from "@/lib/prisma";

const publicItemWhere = {
  status: "PUBLISHED" as const,
  OR: [{ categoryId: null }, { category: { status: "PUBLISHED" as const } }],
};

export const getFilmListing = cache(async (categorySlug?: string) => {
  const [categories, items, page] = await Promise.all([
    prisma.filmCategory.findMany({ where: { status: "PUBLISHED" }, orderBy: [{ sortOrder: "asc" }, { id: "asc" }] }),
    prisma.film.findMany({
      where: { ...publicItemWhere, ...(categorySlug ? { category: { slug: categorySlug, status: "PUBLISHED" } } : {}) },
      include: { category: true },
      orderBy: [{ category: { sortOrder: "asc" } }, { sortOrder: "asc" }, { id: "asc" }],
    }),
    prisma.page.findUnique({ where: { key: "films" }, include: { sections: { orderBy: { sortOrder: "asc" } }, seo: true } }),
  ]);
  return { categories, items, page, sections: Object.fromEntries((page?.sections ?? []).map(section => [section.key, (section.content ?? {}) as Record<string, unknown>])) };
});

export const getFilm = cache(async (slug: string) => prisma.film.findFirst({
  where: { ...publicItemWhere, slug },
  include: { category: true },
}));

