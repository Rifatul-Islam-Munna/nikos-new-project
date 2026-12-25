import { cache } from "react";
import type { ResolvingMetadata } from "next";
import prisma from "@/lib/prisma";
import { pageMetadata } from "@/lib/global-seo";
import { defaultLegalSeo, legalDefaults, legalFields, legalLinkAllowed, type LegalEditorData, type LegalKey } from "@/lib/legal-page-defaults";
import { revalidatePath } from "next/cache";

export const getLegalPage = cache(async (key: LegalKey) => {
  const page = await prisma.page.findUnique({ where: { key }, include: { sections: true, seo: true } });
  const defaults = legalDefaults[key], intro = page?.sections.find(section => section.key === "introduction");
  const header = legalFields({ heroEyebrow: defaults.eyebrow, heroTitle: defaults.title, heroDescription: defaults.description }, intro?.content);
  const maxOrder = Math.max(-1, ...(page?.sections.map(section => section.sortOrder) ?? []));
  const data: LegalEditorData = {
    published: !page || page.status === "PUBLISHED",
    hero: { eyebrow: header.heroEyebrow, title: header.heroTitle, description: header.heroDescription },
    sections: defaults.sections.map((fallback, index) => {
      const record = page?.sections.find(section => section.key === fallback.key);
      return { key: fallback.key, ...legalFields({ title: fallback.title, body: fallback.body }, record?.content), enabled: record?.enabled !== false, sortOrder: record?.sortOrder ?? (page ? maxOrder + index + 1 : index) };
    }),
    seo: { ...legalFields(defaultLegalSeo, page?.seo), ...legalFields({ ogImageAlt: "", twitterImageAlt: "" }, page?.sections.find(section => section.key === "seo-images")?.content) },
  };
  return data;
});

export async function legalMetadata(key: LegalKey, parent: ResolvingMetadata) {
  return pageMetadata(key, `/${key}`, parent);
}

// Called only by the two authenticated server actions; no mutation is exported to the client here.
export async function persistLegalPage(key: LegalKey, data: LegalEditorData, sectionKey?: string) {
  const defaults = legalDefaults[key];
  if (!data || typeof data.published !== "boolean" || !data.hero || [data.hero.eyebrow, data.hero.title, data.hero.description].some(value => typeof value !== "string" || value.length > 10000) || !Array.isArray(data.sections) || data.sections.length !== defaults.sections.length) return { success: false, message: "Invalid legal page fields." };
  if (data.sections.some((section, index) => !section || section.key !== defaults.sections[index].key || typeof section.title !== "string" || section.title.length > 1000 || typeof section.body !== "string" || section.body.length > 100000 || typeof section.enabled !== "boolean")) return { success: false, message: "Invalid legal sections." };
  if (sectionKey && !["hero", "seo", ...defaults.sections.map(section => section.key)].includes(sectionKey)) return { success: false, message: "Invalid section." };
  if (!data.seo || Object.entries(defaultLegalSeo).some(([field, value]) => typeof data.seo[field as keyof typeof defaultLegalSeo] !== typeof value || (typeof value === "string" && String(data.seo[field as keyof typeof defaultLegalSeo]).length > 10000))) return { success: false, message: "Invalid SEO fields." };
  if (!["summary", "summary_large_image"].includes(data.seo.twitterCard)) return { success: false, message: "Invalid Twitter card." };
  for (const url of [data.seo.canonicalUrl, data.seo.ogImageUrl, data.seo.twitterImageUrl]) if (url && !/^\/(?!\/)/.test(url) && !/^https?:\/\//i.test(url)) return { success: false, message: "Use site paths or http(s) SEO URLs." };
  for (const section of data.sections) for (const match of section.body.matchAll(/\[([^\]]+)\]\(([^)]+)\)/g)) if (!legalLinkAllowed(match[2])) return { success: false, message: "Use site, http(s), mailto or tel links." };
  const page = await prisma.page.findUnique({ where: { key }, include: { sections: true } });
  if (!page) return { success: false, message: "Legal page not found." };
  await prisma.$transaction(async tx => {
    if (!sectionKey) await tx.page.update({ where: { id: page.id }, data: { status: data.published ? "PUBLISHED" : "DRAFT" } });
    for (const [index, section] of data.sections.entries()) {
      if (sectionKey && sectionKey !== section.key && !(sectionKey === "hero" && section.key === "introduction")) continue;
      const old = page.sections.find(item => item.key === section.key);
      const content = { ...(old?.content && typeof old.content === "object" && !Array.isArray(old.content) ? old.content : {}), ...(!sectionKey || sectionKey !== "hero" ? { title: section.title, body: section.body } : {}), ...(section.key === "introduction" && (!sectionKey || sectionKey === "hero") ? { heroEyebrow: data.hero.eyebrow, heroTitle: data.hero.title, heroDescription: data.hero.description } : {}) };
      const sortOrder = old?.sortOrder ?? Math.max(-1, ...page.sections.map(item => item.sortOrder)) + index + 1;
      await tx.pageSection.upsert({ where: { pageId_key: { pageId: page.id, key: section.key } }, update: { content, enabled: sectionKey === "hero" ? old?.enabled ?? true : section.enabled }, create: { pageId: page.id, key: section.key, label: section.title, sectionType: "legal", sortOrder, content, enabled: section.enabled } });
    }
    if (!sectionKey || sectionKey === "seo") {
      const { ogImageAlt, twitterImageAlt, ...seo } = Object.fromEntries(Object.keys(defaultLegalSeo).map(field => [field, data.seo[field as keyof typeof defaultLegalSeo]])) as typeof defaultLegalSeo;
      await tx.pageSeo.upsert({ where: { pageId: page.id }, update: seo, create: { pageId: page.id, schemaType: "WebPage", ...seo } });
      const old = page.sections.find(section => section.key === "seo-images");
      const content = { ...(old?.content && typeof old.content === "object" && !Array.isArray(old.content) ? old.content : {}), ogImageAlt, twitterImageAlt };
      await tx.pageSection.upsert({ where: { pageId_key: { pageId: page.id, key: "seo-images" } }, update: { content }, create: { pageId: page.id, key: "seo-images", sectionType: "seo", sortOrder: Math.max(-1, ...page.sections.map(section => section.sortOrder)) + defaults.sections.length + 1, content } });
    }
  });
  revalidatePath(`/${key}`); revalidatePath(`/admin/pages/${key}`);
  return { success: true, message: "Legal page saved successfully." };
}
