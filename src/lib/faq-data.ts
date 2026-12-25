import { cache } from "react";
import prisma from "@/lib/prisma";
import { defaultFaqHero, defaultFaqCta, defaultFaqSeo, faqDefaults, type FaqPageData } from "@/lib/faq-page-defaults";

export const getFaqPage = cache(async () => {
  const page = await prisma.page.findUnique({ where: { key: "faq" }, include: { sections: true, seo: true } });
  const section = (key: string) => page?.sections.find(item => item.key === key);
  const hero = faqDefaults(defaultFaqHero, section("hero")?.content);
  // Older presentation data stored the entire original heading in one field.
  if (hero.heading === "Frequently Asked Questions" && !(section("hero")?.content as Record<string, unknown> | null)?.accentHeading) {
    hero.heading = defaultFaqHero.heading;
  }
  const data: FaqPageData = {
    hero, cta: faqDefaults(defaultFaqCta, section("cta")?.content),
    seo: { ...faqDefaults(defaultFaqSeo, page?.seo), ...faqDefaults({ ogImageAlt: defaultFaqSeo.ogImageAlt, twitterImageAlt: defaultFaqSeo.twitterImageAlt }, section("seo-images")?.content) },
    published: !page || page.status === "PUBLISHED", heroEnabled: section("hero")?.enabled !== false,
    collectionEnabled: section("collection")?.enabled !== false, ctaEnabled: section("cta")?.enabled !== false,
    structuredData: faqDefaults({ structuredData: true }, section("display-settings")?.content).structuredData,
  };
  return { page, data };
});

export const getPublicFaqs = cache(async () => {
  const [items, categories] = await Promise.all([
    prisma.faq.findMany({ where: { status: "PUBLISHED", OR: [{ categoryId: null }, { category: { status: "PUBLISHED" } }] }, select: { id: true, question: true, answer: true, sortOrder: true, categoryId: true }, orderBy: [{ sortOrder: "asc" }, { id: "asc" }] }),
    prisma.faqCategory.findMany({ where: { status: "PUBLISHED" }, select: { id: true, name: true, slug: true, sortOrder: true }, orderBy: [{ sortOrder: "asc" }, { id: "asc" }] }),
  ]);
  const rank = new Map(categories.map((category, index) => [category.id, index]));
  items.sort((a, b) => (rank.get(a.categoryId ?? "") ?? categories.length) - (rank.get(b.categoryId ?? "") ?? categories.length) || a.sortOrder - b.sortOrder || a.id.localeCompare(b.id));
  return { items, categories };
});
