import { siteInfo } from "@/data/site";
export const siteFieldDefaults = {
  siteName: siteInfo.brand, photographerName: siteInfo.name,
  phone: siteInfo.phone, phoneHref: siteInfo.phoneHref, email: siteInfo.email, emailHref: siteInfo.emailHref, address: siteInfo.address,
  textLogoEnabled: true, textLogoPrimary: "NA", textLogoSecondary: "Nikos Arvanitidis Photography",
  mainLogoUrl: "", lightLogoUrl: "", darkLogoUrl: "", mobileLogoUrl: "", footerLogoUrl: "",
  facebookUrl: siteInfo.facebook, instagramUrl: siteInfo.instagram,
  footerText: "Timeless wedding photography,\ncreated with emotion and honesty.", copyrightText: "© {year} Nikos Arvanitidis Photography",
};
export const logoKeys = ["mainLogoUrl", "lightLogoUrl", "darkLogoUrl", "mobileLogoUrl", "footerLogoUrl"] as const;
export const siteLabelDefaults = { contact: "Contact", explore: "Explore", follow: "Follow", instagram: "Instagram", facebook: "Facebook", email: "Email" };
export type SiteFields = typeof siteFieldDefaults;
export type SitePage = { key: string; title: string; slug: string; showInNav: boolean; showInFooter: boolean; sortOrder: number; status: string };
export type NavigationItem = { label: string; href: string };
export type SiteSettingsData = { fields: SiteFields; labels: typeof siteLabelDefaults; logoAlts: Record<typeof logoKeys[number], string> };
export function safeSiteUrl(value: string, kind: "web" | "image" | "email" | "phone") {
  if (!value) return true;
  if (/[\u0000-\u0020]/.test(value)) return false;
  if (kind === "email") return /^mailto:[^\s@]+@[^\s@]+\.[^\s@]+$/i.test(value);
  if (kind === "phone") return /^tel:\+?[\d().-]+$/i.test(value);
  if (kind === "image") return /^\/(?!\/)/.test(value) && !value.includes("\\") && !value.split("/").includes("..");
  try { return ["http:", "https:"].includes(new URL(value).protocol); } catch { return false; }
}
