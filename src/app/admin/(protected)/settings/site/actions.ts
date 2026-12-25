"use server";
import prisma from "@/lib/prisma";
import { getCurrentAdmin } from "@/lib/admin-auth";
import { revalidatePath } from "next/cache";
import { siteFieldDefaults, siteLabelDefaults, logoKeys, safeSiteUrl, type SiteSettingsData, type SitePage } from "@/lib/site-settings-defaults";
export async function saveSiteSettings(data: SiteSettingsData, pages: SitePage[]) {
  if (!(await getCurrentAdmin())) return { success: false, message: "Unauthorized." };
  if (!data || !data.fields || Object.entries(siteFieldDefaults).some(([key, value]) => typeof data.fields[key as keyof typeof siteFieldDefaults] !== typeof value || (typeof value === "string" && String(data.fields[key as keyof typeof siteFieldDefaults]).length > 10000))) return { success: false, message: "Invalid site settings." };
  if (!data.fields.siteName.trim() || !data.fields.photographerName.trim() || data.fields.siteName.length > 160 || data.fields.photographerName.length > 160 || data.fields.textLogoPrimary.length > 12 || data.fields.textLogoSecondary.length > 160) return { success: false, message: "Check the site and logo text lengths." };
  if (!data.labels || Object.keys(siteLabelDefaults).some(key => typeof data.labels[key as keyof typeof siteLabelDefaults] !== "string" || !data.labels[key as keyof typeof siteLabelDefaults].trim() || data.labels[key as keyof typeof siteLabelDefaults].length > 100)) return { success: false, message: "Use nonempty labels up to 100 characters." };
  if (!data.logoAlts || logoKeys.some(key => typeof data.logoAlts[key] !== "string" || data.logoAlts[key].length > 300 || !safeSiteUrl(data.fields[key], "image"))) return { success: false, message: "Use local uploaded logo URLs and valid alt text." };
  if (logoKeys.some(key => data.fields[key] && !data.logoAlts[key].trim())) return { success: false, message: "Add alt text for each configured logo." };
  if (![data.fields.facebookUrl, data.fields.instagramUrl].every(value => safeSiteUrl(value, "web")) || !safeSiteUrl(data.fields.emailHref, "email") || !safeSiteUrl(data.fields.phoneHref, "phone")) return { success: false, message: "Use valid http(s), mailto and tel links." };
  if (data.fields.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.fields.email)) return { success: false, message: "Enter a valid email address." };
  if (!Array.isArray(pages) || pages.length > 100 || pages.some(page => !page || typeof page.key !== "string" || typeof page.showInNav !== "boolean" || typeof page.showInFooter !== "boolean") || new Set(pages.map(page => page.key)).size !== pages.length) return { success: false, message: "Invalid navigation settings." };
  const existingPages = await prisma.page.findMany({ where: { key: { in: pages.map(page => page.key) } }, select: { key: true, showInNav: true, showInFooter: true } });
  if (existingPages.length !== pages.length) return { success: false, message: "Navigation page not found." };
  const existing = await prisma.siteSetting.findUnique({ where: { id: "site" }, select: { extraSettings: true } });
  const object = (value: unknown) => value && typeof value === "object" && !Array.isArray(value) ? value as Record<string, string> : {};
  const extra = object(existing?.extraSettings);
  const labels = Object.fromEntries(Object.keys(siteLabelDefaults).map(key => [key, data.labels[key as keyof typeof siteLabelDefaults]]));
  const logoAlts = Object.fromEntries(logoKeys.map(key => [key, data.logoAlts[key]]));
  const fields = Object.fromEntries(Object.keys(siteFieldDefaults).map(key => [key, data.fields[key as keyof typeof siteFieldDefaults]])) as typeof siteFieldDefaults;
  await prisma.$transaction(async tx => {
    await tx.siteSetting.upsert({ where: { id: "site" }, update: { ...fields, extraSettings: { ...extra, labels: { ...object(extra.labels), ...labels }, logoAlts: { ...object(extra.logoAlts), ...logoAlts } } }, create: { id: "site", ...fields, extraSettings: { labels, logoAlts } } });
    for (const page of pages) {
      const old = existingPages.find(item => item.key === page.key)!;
      if (old.showInNav !== page.showInNav || old.showInFooter !== page.showInFooter) await tx.page.update({ where: { key: page.key }, data: { showInNav: page.showInNav, showInFooter: page.showInFooter } });
    }
  });
  revalidatePath("/", "layout"); revalidatePath("/admin/settings/site");
  return { success: true, message: "Site settings saved successfully." };
}
