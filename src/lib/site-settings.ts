import { cache } from "react";
import prisma from "@/lib/prisma";
import { siteFieldDefaults, siteLabelDefaults, logoKeys, safeSiteUrl, type SiteSettingsData, type SitePage, type NavigationItem } from "@/lib/site-settings-defaults";
import { leftNavigation, rightNavigation } from "@/data/navigation";

export function normalizeSiteSettings(row: Record<string, unknown> | null): SiteSettingsData {
  const fields = Object.fromEntries(Object.entries(siteFieldDefaults).map(([key, fallback]) => [key, typeof row?.[key] === typeof fallback ? row?.[key] : fallback])) as typeof siteFieldDefaults;
  const extra = row?.extraSettings && typeof row.extraSettings === "object" && !Array.isArray(row.extraSettings) ? row.extraSettings as Record<string, unknown> : {};
  const labels = { ...siteLabelDefaults }, logoAlts = Object.fromEntries(logoKeys.map(key => [key, fields.siteName])) as SiteSettingsData["logoAlts"];
  for (const key of Object.keys(labels) as (keyof typeof labels)[]) if (typeof (extra.labels as Record<string, unknown>)?.[key] === "string" && (extra.labels as Record<string, string>)[key].trim()) labels[key] = (extra.labels as Record<string, string>)[key];
  for (const key of logoKeys) if (typeof (extra.logoAlts as Record<string, unknown>)?.[key] === "string") logoAlts[key] = (extra.logoAlts as Record<string, string>)[key];
  for (const key of logoKeys) if (!safeSiteUrl(fields[key], "image")) fields[key] = "";
  for (const key of ["facebookUrl", "instagramUrl"] as const) if (!safeSiteUrl(fields[key], "web")) fields[key] = "";
  if (!safeSiteUrl(fields.emailHref, "email")) fields.emailHref = "";
  if (!safeSiteUrl(fields.phoneHref, "phone")) fields.phoneHref = "";
  return { fields, labels, logoAlts };
}
export const getSiteSettings = cache(async () => normalizeSiteSettings(await prisma.siteSetting.findUnique({ where: { id: "site" } })));
export const getSitePages = cache(async (): Promise<SitePage[]> => prisma.page.findMany({ select: { key: true, title: true, slug: true, showInNav: true, showInFooter: true, sortOrder: true, status: true }, orderBy: [{ sortOrder: "asc" }, { key: "asc" }] }));

export function siteNavigation(pages: SitePage[]) {
  const known = new Set([...leftNavigation, ...rightNavigation].map(item => item.href));
  const item = (fallback: NavigationItem, mode: "showInNav" | "showInFooter") => {
    const page = pages.find(page => page.slug === fallback.href);
    if (page && (page.status !== "PUBLISHED" || !page[mode])) return null;
    const label = page?.key === "blog" && page.title === "Blog / Journal" ? fallback.label : page?.title || fallback.label;
    return { label, href: fallback.href };
  };
  const list = (items: NavigationItem[], mode: "showInNav" | "showInFooter") => items.map(value => item(value, mode)).filter((value): value is NavigationItem => !!value);
  const extra = pages.filter(page => page.status === "PUBLISHED" && page.showInNav && !known.has(page.slug) && /^\/(?!\/)/.test(page.slug)).map(page => ({ label: page.title, href: page.slug }));
  const footer = list([{ label: "About", href: "/about" }, ...leftNavigation, ...(pages.some(page => page.key === "faq" && page.showInFooter) ? [{ label: "FAQ", href: "/faq" }] : []), { label: "Contact", href: "/contact" }], "showInFooter");
  const footerKnown = new Set(["/about", ...leftNavigation.map(item => item.href), "/faq", "/contact", "/privacy-policy", "/terms"]);
  footer.push(...pages.filter(page => page.status === "PUBLISHED" && page.showInFooter && !footerKnown.has(page.slug) && /^\/(?!\/)/.test(page.slug)).map(page => ({ label: page.title, href: page.slug })));
  const legal = list([{ label: "Privacy Policy", href: "/privacy-policy" }, { label: "Terms", href: "/terms" }], "showInFooter").map(link => ({ ...link, label: link.href === "/terms" && link.label === "Terms & Conditions" ? "Terms" : link.label }));
  return { left: list(leftNavigation, "showInNav"), right: [...list(rightNavigation, "showInNav"), ...extra], footer, legal };
}
