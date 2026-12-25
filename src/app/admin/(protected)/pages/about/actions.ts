"use server";

import { Prisma } from "@/generated/prisma/client";
import { revalidatePath } from "next/cache";
import prisma from "@/lib/prisma";
import { getCurrentAdmin } from "@/lib/admin-auth";
import { defaultAboutHeroContent, defaultAboutBiographyContent, defaultAboutAwardsContent, defaultAboutSocialContent, defaultAboutCtaContent, defaultAboutSeoContent } from "@/lib/about-section-defaults";

function validLink(value: string) { return value === "" || /^\/(?!\/)/.test(value) || /^https?:\/\//i.test(value) || /^mailto:[^\s]+$/i.test(value); }
function validAboutContent(data: unknown, defaults: Record<string, unknown>): boolean {
  if (!data || typeof data !== "object" || Array.isArray(data)) return false;
  const value = data as Record<string, unknown>;
  return Object.entries(defaults).every(([key, fallback]) => {
    const field = value[key];
    if (Array.isArray(fallback)) return Array.isArray(field) && field.every(item => validAboutContent(item, fallback[0]));
    if (typeof field !== typeof fallback) return false;
    if (typeof field === "string") {
      if (/image$/i.test(key)) return field === "" || /^\/(?!\/)/.test(field);
      if (/url$|link$/i.test(key)) return validLink(field);
    }
    return true;
  });
}

export type AdminAboutHeroContent = typeof defaultAboutHeroContent;

export async function saveAboutHero(data: AdminAboutHeroContent, enabled: boolean) {
  const admin = await getCurrentAdmin();
  if (!admin) return { success: false, message: "Unauthorized." };
  if (typeof enabled !== "boolean" || !validAboutContent(data, defaultAboutHeroContent)) return { success: false, message: "Please check the section fields and use local image URLs and valid links." };
  const page = await prisma.page.findUnique({ where: { key: "about" } });
  if (!page) return { success: false, message: "About page not found." };
  const existing = await prisma.pageSection.findUnique({ where: { pageId_key: { pageId: page.id, key: "hero" } } });
  const content = { ...(existing?.content && typeof existing.content === "object" && !Array.isArray(existing.content) ? existing.content : {}), ...data };
  await prisma.pageSection.upsert({
    where: { pageId_key: { pageId: page.id, key: "hero" } },
    update: { label: "About Hero", sectionType: "hero", enabled, sortOrder: 0, content },
    create: { pageId: page.id, key: "hero", label: "About Hero", sectionType: "hero", enabled, sortOrder: 0, content },
  });
  revalidatePath("/about");
  revalidatePath("/admin/pages/about");
  return { success: true, message: "About Hero saved successfully." };
}

export type AdminAboutBiographyContent = typeof defaultAboutBiographyContent;

export async function saveAboutBiography(data: AdminAboutBiographyContent, enabled: boolean) {
  const admin = await getCurrentAdmin();
  if (!admin) return { success: false, message: "Unauthorized." };
  if (typeof enabled !== "boolean" || !validAboutContent(data, defaultAboutBiographyContent)) return { success: false, message: "Please check the section fields and use local image URLs and valid links." };
  const page = await prisma.page.findUnique({ where: { key: "about" } });
  if (!page) return { success: false, message: "About page not found." };
  const existing = await prisma.pageSection.findUnique({ where: { pageId_key: { pageId: page.id, key: "biography" } } });
  const content = { ...(existing?.content && typeof existing.content === "object" && !Array.isArray(existing.content) ? existing.content : {}), ...data };
  await prisma.pageSection.upsert({
    where: { pageId_key: { pageId: page.id, key: "biography" } },
    update: { label: "Personal Introduction", sectionType: "biography", enabled, sortOrder: 1, content },
    create: { pageId: page.id, key: "biography", label: "Personal Introduction", sectionType: "biography", enabled, sortOrder: 1, content },
  });
  revalidatePath("/about");
  revalidatePath("/admin/pages/about");
  return { success: true, message: "Personal Introduction saved successfully." };
}

export type AdminAboutAwardsContent = typeof defaultAboutAwardsContent;

export async function saveAboutAwards(data: AdminAboutAwardsContent, enabled: boolean) {
  const admin = await getCurrentAdmin();
  if (!admin) return { success: false, message: "Unauthorized." };
  if (typeof enabled !== "boolean" || !validAboutContent(data, defaultAboutAwardsContent)) return { success: false, message: "Please check the section fields and use local image URLs and valid links." };
  const page = await prisma.page.findUnique({ where: { key: "about" } });
  if (!page) return { success: false, message: "About page not found." };
  const existing = await prisma.pageSection.findUnique({ where: { pageId_key: { pageId: page.id, key: "awards" } } });
  const content = { ...(existing?.content && typeof existing.content === "object" && !Array.isArray(existing.content) ? existing.content : {}), ...data };
  await prisma.pageSection.upsert({
    where: { pageId_key: { pageId: page.id, key: "awards" } },
    update: { label: "Awards", sectionType: "awards", enabled, sortOrder: 2, content },
    create: { pageId: page.id, key: "awards", label: "Awards", sectionType: "awards", enabled, sortOrder: 2, content },
  });
  revalidatePath("/about");
  revalidatePath("/admin/pages/about");
  return { success: true, message: "Awards saved successfully." };
}

export type AdminAboutSocialContent = typeof defaultAboutSocialContent;

export async function saveAboutSocial(data: AdminAboutSocialContent, enabled: boolean) {
  const admin = await getCurrentAdmin();
  if (!admin) return { success: false, message: "Unauthorized." };
  if (typeof enabled !== "boolean" || !validAboutContent(data, defaultAboutSocialContent)) return { success: false, message: "Please check the section fields and use local image URLs and valid links." };
  const page = await prisma.page.findUnique({ where: { key: "about" } });
  if (!page) return { success: false, message: "About page not found." };
  const existing = await prisma.pageSection.findUnique({ where: { pageId_key: { pageId: page.id, key: "editorial-images" } } });
  const content = { ...(existing?.content && typeof existing.content === "object" && !Array.isArray(existing.content) ? existing.content : {}), ...data };
  await prisma.pageSection.upsert({
    where: { pageId_key: { pageId: page.id, key: "editorial-images" } },
    update: { label: "Follow Gallery & Social Links", sectionType: "editorial-images", enabled, sortOrder: 3, content },
    create: { pageId: page.id, key: "editorial-images", label: "Follow Gallery & Social Links", sectionType: "editorial-images", enabled, sortOrder: 3, content },
  });
  revalidatePath("/about");
  revalidatePath("/admin/pages/about");
  return { success: true, message: "Follow Gallery & Social Links saved successfully." };
}

export type AdminAboutCtaContent = typeof defaultAboutCtaContent;

export async function saveAboutCta(data: AdminAboutCtaContent, enabled: boolean) {
  const admin = await getCurrentAdmin();
  if (!admin) return { success: false, message: "Unauthorized." };
  if (typeof enabled !== "boolean" || !validAboutContent(data, defaultAboutCtaContent)) return { success: false, message: "Please check the section fields and use local image URLs and valid links." };
  const page = await prisma.page.findUnique({ where: { key: "about" } });
  if (!page) return { success: false, message: "About page not found." };
  const existing = await prisma.pageSection.findUnique({ where: { pageId_key: { pageId: page.id, key: "cta" } } });
  const content = { ...(existing?.content && typeof existing.content === "object" && !Array.isArray(existing.content) ? existing.content : {}), ...data };
  await prisma.pageSection.upsert({
    where: { pageId_key: { pageId: page.id, key: "cta" } },
    update: { label: "Contact CTA", sectionType: "cta", enabled, sortOrder: 7, content },
    create: { pageId: page.id, key: "cta", label: "Contact CTA", sectionType: "cta", enabled, sortOrder: 7, content },
  });
  revalidatePath("/about");
  revalidatePath("/admin/pages/about");
  return { success: true, message: "Contact CTA saved successfully." };
}

export type AdminAboutSeoContent = typeof defaultAboutSeoContent;

export async function saveAboutSeo(data: AdminAboutSeoContent) {
  const admin = await getCurrentAdmin();
  if (!admin) return { success: false, message: "Unauthorized." };
  if (!validAboutContent(data, defaultAboutSeoContent) || !["summary", "summary_large_image"].includes(data.twitterCard) || !["", "AboutPage", "ProfilePage", "WebPage"].includes(data.schemaType)) return { success: false, message: "Please check the SEO fields." };
  for (const value of [data.canonicalUrl, data.ogImageUrl, data.twitterImageUrl]) {
    if (value && !/^\/(?!\/)/.test(value) && !/^https?:\/\//i.test(value)) return { success: false, message: "SEO URLs must use a site path or http(s) URL." };
  }
  let customSchemaJson: Prisma.InputJsonValue | typeof Prisma.DbNull = Prisma.DbNull;
  if (data.customSchemaJson.trim()) {
    try {
      const parsed = JSON.parse(data.customSchemaJson);
      if (!parsed || typeof parsed !== "object") return { success: false, message: "Custom Schema JSON must be an object or array." };
      customSchemaJson = parsed;
    } catch { return { success: false, message: "Custom Schema JSON is invalid." }; }
  }
  const page = await prisma.page.findUnique({ where: { key: "about" } });
  if (!page) return { success: false, message: "About page not found." };
  const { ogImageAlt, twitterImageAlt, ...fields } = data;
  const seoData = { ...fields, customSchemaJson };
  await prisma.$transaction([
    prisma.pageSeo.upsert({ where: { pageId: page.id }, update: seoData, create: { pageId: page.id, ...seoData } }),
    // PageSeo has no image-alt columns; keep this About-only presentation data in PageSection.
    prisma.pageSection.upsert({
      where: { pageId_key: { pageId: page.id, key: "seo-images" } },
      update: { label: "SEO Image Alt Text", content: { ogImageAlt, twitterImageAlt } },
      create: { pageId: page.id, key: "seo-images", label: "SEO Image Alt Text", sectionType: "seo-images", enabled: true, sortOrder: 8, content: { ogImageAlt, twitterImageAlt } },
    }),
  ]);
  revalidatePath("/about");
  revalidatePath("/admin/pages/about");
  return { success: true, message: "About SEO saved successfully." };
}

export type AdminAboutSettingsContent = { published: boolean; showInNav: boolean };

export async function saveAboutSettings(data: AdminAboutSettingsContent) {
  const admin = await getCurrentAdmin();
  if (!admin) return { success: false, message: "Unauthorized." };
  if (!data || typeof data.published !== "boolean" || typeof data.showInNav !== "boolean") return { success: false, message: "Please check the page settings." };
  const page = await prisma.page.findUnique({ where: { key: "about" } });
  if (!page) return { success: false, message: "About page not found." };
  await prisma.page.update({ where: { id: page.id }, data: { status: data.published ? "PUBLISHED" : "DRAFT", showInNav: data.showInNav } });
  revalidatePath("/about");
  revalidatePath("/admin/pages/about");
  return { success: true, message: "About page settings saved successfully." };
}
