"use server";
import prisma from "@/lib/prisma";
import { getCurrentAdmin } from "@/lib/admin-auth";
import { revalidatePath } from "next/cache";
import { defaultContactHero, defaultContactInfo, defaultContactForm, defaultContactBehaviour, defaultContactCta, defaultContactSeo, type ContactPageData } from "@/lib/contact-page-defaults";
export async function saveContactPage(data: ContactPageData, group?: string) {
  if (!(await getCurrentAdmin())) return { success: false, message: "Unauthorized." };
  const defaults = { hero: defaultContactHero, info: defaultContactInfo, form: defaultContactForm, behaviour: defaultContactBehaviour, cta: defaultContactCta, seo: defaultContactSeo };
  if (!data || Object.entries(defaults).some(([key, values]) => { const input = data[key as keyof typeof defaults]; return !input || typeof input !== "object" || Object.entries(values).some(([field, value]) => typeof (input as Record<string, unknown>)[field] !== typeof value || (typeof value === "string" && String((input as Record<string, unknown>)[field]).length > 10000)); }) || [data.published, data.heroEnabled, data.infoEnabled, data.formEnabled, data.ctaEnabled].some(value => typeof value !== "boolean")) return { success: false, message: "Invalid page fields." };
  if (group && ![...Object.keys(defaults), "eventTypes", "settings"].includes(group)) return { success: false, message: "Invalid section." };
  if (!Array.isArray(data.eventTypes) || !data.eventTypes.length || data.eventTypes.length > 30 || data.eventTypes.some(value => typeof value !== "string" || !value.trim() || value.length > 100) || new Set(data.eventTypes).size !== data.eventTypes.length) return { success: false, message: "Use distinct event types, one per line." };
  if (!["summary", "summary_large_image"].includes(data.seo.twitterCard)) return { success: false, message: "Invalid Twitter card." };
  for (const url of [data.cta.buttonUrl, data.cta.image, data.seo.canonicalUrl, data.seo.ogImageUrl, data.seo.twitterImageUrl]) if (url && !/^\/(?!\/)/.test(url) && !/^https?:\/\//i.test(url)) return { success: false, message: "Use site paths or http(s) URLs." };
  if (data.cta.image && !/^\/(?!\/)/.test(data.cta.image)) return { success: false, message: "Use a local CTA image URL." };
  const page = await prisma.page.findUnique({ where: { key: "contact" }, include: { sections: true } });
  if (!page) return { success: false, message: "Contact page not found." };
  const pick = <T extends object>(example: T, value: T) => Object.fromEntries(Object.keys(example).map(key => [key, value[key as keyof T]])) as T;
  const { ogImageAlt, twitterImageAlt, ...seo } = pick(defaultContactSeo, data.seo);
  await prisma.$transaction(async tx => {
    if (!group || group === "settings") await tx.page.update({ where: { id: page.id }, data: { status: data.published ? "PUBLISHED" : "DRAFT" } });
    const sections = [
      { group: "hero", key: "hero", content: pick(defaultContactHero, data.hero), enabled: data.heroEnabled, sortOrder: 0 },
      { group: "info", key: "contact-information", content: pick(defaultContactInfo, data.info), enabled: data.infoEnabled, sortOrder: 1 },
      { group: "form", key: "inquiry-form", content: pick(defaultContactForm, data.form), enabled: data.formEnabled, sortOrder: 2 },
      { group: "eventTypes", key: "event-types", content: { values: data.eventTypes }, enabled: true, sortOrder: 3 },
      { group: "behaviour", key: "form-behaviour", content: pick(defaultContactBehaviour, data.behaviour), enabled: true, sortOrder: 4 },
      { group: "cta", key: "cta", content: pick(defaultContactCta, data.cta), enabled: data.ctaEnabled, sortOrder: 9 },
      { group: "seo", key: "seo-images", content: { ogImageAlt, twitterImageAlt }, enabled: true, sortOrder: 10 },
    ];
    for (const { group: sectionGroup, ...section } of sections) {
      if (group && group !== sectionGroup && !(group === "settings" && ["hero", "info", "form", "cta"].includes(sectionGroup))) continue;
      const old = page.sections.find(item => item.key === section.key)?.content;
      const content = { ...(old && typeof old === "object" && !Array.isArray(old) ? old : {}), ...section.content };
      await tx.pageSection.upsert({ where: { pageId_key: { pageId: page.id, key: section.key } }, update: { ...section, content }, create: { ...section, pageId: page.id, sectionType: section.key, label: section.key, content } });
    }
    if (!group || group === "seo") await tx.pageSeo.upsert({ where: { pageId: page.id }, update: seo, create: { pageId: page.id, schemaType: "ContactPage", ...seo } });
  });
  revalidatePath("/contact"); revalidatePath("/admin/pages/contact"); return { success: true, message: "Contact page saved successfully." };
}
