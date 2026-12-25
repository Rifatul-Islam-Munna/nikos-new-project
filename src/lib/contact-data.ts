import { cache } from "react";
import prisma from "@/lib/prisma";
import { siteInfo } from "@/data/site";
import { getSiteSettings } from "@/lib/site-settings";
import { contactDefaults, defaultContactHero, defaultContactInfo, defaultContactForm, defaultContactBehaviour, defaultContactCta, defaultContactSeo, defaultContactEventTypes, type ContactPageData } from "@/lib/contact-page-defaults";
export const getContactPage = cache(async () => {
  const [page, settings] = await Promise.all([prisma.page.findUnique({ where: { key: "contact" }, include: { sections: true, seo: true } }), getSiteSettings()]);
  const site = { ...settings.fields };
  const section = (key: string) => page?.sections.find(item => item.key === key);
  const values = (section("event-types")?.content as { values?: unknown } | null)?.values;
  const eventTypes = Array.isArray(values) && values.length && values.every(value => typeof value === "string" && value.trim()) ? values as string[] : defaultContactEventTypes;
  const data: ContactPageData = { hero: contactDefaults(defaultContactHero, section("hero")?.content), info: contactDefaults(defaultContactInfo, section("contact-information")?.content), form: contactDefaults(defaultContactForm, section("inquiry-form")?.content), behaviour: contactDefaults(defaultContactBehaviour, section("form-behaviour")?.content), cta: contactDefaults(defaultContactCta, section("cta")?.content), seo: { ...contactDefaults(defaultContactSeo, page?.seo), ...contactDefaults({ ogImageAlt: defaultContactSeo.ogImageAlt, twitterImageAlt: defaultContactSeo.twitterImageAlt }, section("seo-images")?.content) }, eventTypes, published: !page || page.status === "PUBLISHED", heroEnabled: section("hero")?.enabled !== false, infoEnabled: section("contact-information")?.enabled !== false, formEnabled: section("inquiry-form")?.enabled !== false, ctaEnabled: section("cta")?.enabled !== false };
  const oldHero = section("hero")?.content as Record<string, unknown> | null | undefined;
  if (typeof oldHero?.heading === "string" && typeof oldHero.accentHeading !== "string") {
    const words = oldHero.heading.trim().split(/\s+/), split = Math.max(1, Math.floor(words.length / 2));
    data.hero.heading = words.slice(0, split).join(" ");
    data.hero.accentHeading = words.slice(split).join(" ");
  }
  const email = site?.email || siteInfo.email, phone = site?.phone || siteInfo.phone;
  const safeSocial = (value: string | null | undefined, fallback: string) => value && /^https?:\/\//i.test(value) ? value : fallback;
  return { data, site: { email, phone, address: site?.address || siteInfo.address, emailHref: site?.emailHref?.startsWith("mailto:") ? site.emailHref : `mailto:${email}`, phoneHref: site?.phoneHref?.startsWith("tel:") ? site.phoneHref : `tel:${phone.replace(/[^+\d]/g, "")}`, instagram: safeSocial(site?.instagramUrl, siteInfo.instagram), facebook: safeSocial(site?.facebookUrl, siteInfo.facebook) } };
});
