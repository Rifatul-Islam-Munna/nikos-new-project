"use server";
import prisma from "@/lib/prisma";
import { getCurrentAdmin } from "@/lib/admin-auth";
import { revalidatePath } from "next/cache";
import { defaultFaqHero, defaultFaqCta, defaultFaqSeo, type FaqPageData } from "@/lib/faq-page-defaults";

export async function saveFaqPage(data: FaqPageData) {
  if (!(await getCurrentAdmin())) return { success: false, message: "Unauthorized." };
  const valid = (input: unknown, defaults: object) => !!input && typeof input === "object" && !Array.isArray(input) && Object.entries(defaults).every(([key, value]) => typeof (input as Record<string, unknown>)[key] === typeof value);
  if (!data || !valid(data.hero, defaultFaqHero) || !valid(data.cta, defaultFaqCta) || !valid(data.seo, defaultFaqSeo) || [data.published, data.heroEnabled, data.collectionEnabled, data.ctaEnabled, data.structuredData].some(value => typeof value !== "boolean")) return { success: false, message: "Invalid page fields." };
  if (!["summary", "summary_large_image"].includes(data.seo.twitterCard)) return { success: false, message: "Invalid Twitter card." };
  for (const url of [data.cta.buttonUrl, data.cta.image, data.seo.canonicalUrl, data.seo.ogImageUrl, data.seo.twitterImageUrl]) {
    if (url && !/^\/(?!\/)/.test(url) && !/^https?:\/\//i.test(url)) return { success: false, message: "Use site paths or http(s) URLs." };
  }
  if (data.cta.image && !/^\/(?!\/)/.test(data.cta.image)) return { success: false, message: "Use a local CTA image URL." };
  const page = await prisma.page.findUnique({ where: { key: "faq" }, include: { sections: true } });
  if (!page) return { success: false, message: "FAQ page not found." };
  const pick = <T extends object>(defaults: T, value: T) => Object.fromEntries(Object.keys(defaults).map(key => [key, value[key as keyof T]])) as T;
  const { ogImageAlt, twitterImageAlt, ...seo } = pick(defaultFaqSeo, data.seo);
  await prisma.$transaction(async tx => {
    await tx.page.update({ where: { id: page.id }, data: { status: data.published ? "PUBLISHED" : "DRAFT" } });
    const sections = [
      { key: "hero", content: pick(defaultFaqHero, data.hero), enabled: data.heroEnabled, sortOrder: 0 },
      { key: "collection", content: {}, enabled: data.collectionEnabled, sortOrder: 1 },
      { key: "display-settings", content: { structuredData: data.structuredData }, enabled: true, sortOrder: 2 },
      { key: "cta", content: pick(defaultFaqCta, data.cta), enabled: data.ctaEnabled, sortOrder: 7 },
      { key: "seo-images", content: { ogImageAlt, twitterImageAlt }, enabled: true, sortOrder: 8 },
    ];
    for (const section of sections) {
      const old = page.sections.find(item => item.key === section.key)?.content;
      const content = { ...(old && typeof old === "object" && !Array.isArray(old) ? old : {}), ...section.content };
      await tx.pageSection.upsert({ where: { pageId_key: { pageId: page.id, key: section.key } }, update: { ...section, content }, create: { ...section, pageId: page.id, label: section.key, sectionType: section.key, content } });
    }
    await tx.pageSeo.upsert({ where: { pageId: page.id }, update: seo, create: { pageId: page.id, schemaType: "FAQPage", ...seo } });
  });
  revalidatePath("/faq"); revalidatePath("/admin/pages/faq"); revalidatePath("/admin/faq");
  return { success: true, message: "FAQ page saved successfully." };
}
