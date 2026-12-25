import { cache } from "react";
import prisma from "@/lib/prisma";

const publicItemWhere = {
  status: "PUBLISHED" as const,
  OR: [{ categoryId: null }, { category: { status: "PUBLISHED" as const } }],
};

export const getStoryListing = cache(async (categorySlug?: string) => {
  const [categories, items, page] = await Promise.all([
    prisma.storyCategory.findMany({ where: { status: "PUBLISHED" }, orderBy: [{ sortOrder: "asc" }, { id: "asc" }] }),
    prisma.story.findMany({
      where: { ...publicItemWhere, ...(categorySlug ? { category: { slug: categorySlug, status: "PUBLISHED" } } : {}) },
      include: { category: true },
      orderBy: [{ category: { sortOrder: "asc" } }, { sortOrder: "asc" }, { id: "asc" }],
    }),
    prisma.page.findUnique({ where: { key: "stories" }, include: { sections: { orderBy: { sortOrder: "asc" } }, seo: true } }),
  ]);
  return { categories, items, page, sections: Object.fromEntries((page?.sections ?? []).map(section => [section.key, (section.content ?? {}) as Record<string, unknown>])) };
});

const getStoryBySlug = cache(async (slug: string) => prisma.story.findFirst({
  where: { ...publicItemWhere, slug },
  include: { category: true, gallery: { orderBy: [{ sortOrder: "asc" }, { id: "asc" }] } },
}));

const legacySlugs:Record<string,string>={"konstantinos-georgia-thessaloniki":"konstantinos-georgia","stefanos-konstantina-sifnos":"stefanos-konstantina","thanos-eleni-paris":"thanos-eleni"};
export const getStory=cache(async(slug:string)=>await getStoryBySlug(slug)??(legacySlugs[slug]?await getStoryBySlug(legacySlugs[slug]):null));
