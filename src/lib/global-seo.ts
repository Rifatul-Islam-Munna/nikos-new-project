import { cache } from "react";
import type { Metadata, ResolvingMetadata } from "next";
import prisma from "@/lib/prisma";
import { getSiteSettings } from "@/lib/site-settings";
import { staticSeoMetadata } from "@/lib/seo-defaults";

import { normalizeGlobalSeo, seoUrl } from "@/lib/global-seo-fields";
const getGlobalSeoRecord = cache(() => prisma.globalSeoSetting.findUnique({ where: { id: "global" } }));
export const getGlobalSeo = cache(async () => normalizeGlobalSeo(await getGlobalSeoRecord()));

// Only project known typed properties; never emit arbitrary stored JSON-LD.
export async function globalStructuredData() {
  const [row, site] = await Promise.all([getGlobalSeoRecord(), getSiteSettings()]);
  const settings = normalizeGlobalSeo(row);
  const base = seoUrl(settings.canonicalDomain) || "https://nikosarvanitidis.com/";
  return [row?.organizationSchema, row?.websiteSchema].flatMap((value, index) => {
    if (!value || typeof value !== "object" || Array.isArray(value)) return [];
    const config = value as Record<string, unknown>;
    const allowed = index ? ["WebSite"] : ["Organization", "ProfessionalService", "LocalBusiness"];
    const type = typeof config["@type"] === "string" && allowed.includes(config["@type"]) ? config["@type"] : allowed[0];
    const name = typeof config.name === "string" && config.name.trim() ? config.name : settings.siteName || site.fields.siteName;
    const logo = seoUrl(typeof config.logo === "string" ? config.logo : site.fields.mainLogoUrl, base, true);
    return [{"@context":"https://schema.org", "@type":type, name, url:base,
      ...(!index ? { ...(logo ? {logo}:{}), email:site.fields.email, telephone:site.fields.phone,
        address:site.fields.address, sameAs:[site.fields.facebookUrl,site.fields.instagramUrl].filter(value=>seoUrl(value,undefined,true)) } : {}),
    }];
  });
}

export async function globalMetadata(): Promise<Metadata> {
  const [s, site] = await Promise.all([getGlobalSeo(), getSiteSettings()]);
  const fallback = staticSeoMetadata;
  const base = seoUrl(s.canonicalDomain) || "https://nikosarvanitidis.com/";
  const title = s.defaultTitle || (fallback.title as {default: string}).default;
  const description = s.defaultDescription || fallback.description || undefined;
  const image = seoUrl(s.defaultOgImageUrl, undefined, true) || "/images/home/hero.jpg";
  return {
    ...fallback, metadataBase: new URL(base),
    title: { default: title, template: s.titleTemplate || "%s | Nikos Arvanitidis" }, description,
    keywords: s.defaultKeywords ? s.defaultKeywords.split(",").map(v => v.trim()).filter(Boolean) : fallback.keywords,
    applicationName: s.siteName || site.fields.siteName,
    authors: [{ name: s.authorName || site.fields.photographerName, url: base }],
    creator: s.authorName || site.fields.photographerName, publisher: s.publisherName || site.fields.siteName,
    alternates: { canonical: base },
    openGraph: { type: "website", locale: "en_US", url: base, siteName: s.siteName || site.fields.siteName,
      title: s.defaultOgTitle || title, description: s.defaultOgDescription || description,
      images: [{url: image, alt: s.siteName || site.fields.siteName, width:1200, height:630}] },
    twitter: { card: s.twitterCard === "summary" ? "summary" : "summary_large_image",
      title: s.defaultOgTitle || title, description: s.defaultOgDescription || description,
      images: [image], ...(s.twitterSite ? {site:s.twitterSite}:{}), ...(s.twitterCreator ? {creator:s.twitterCreator}:{}) },
    robots: { index:s.robotsIndex, follow:s.robotsFollow, googleBot:{index:s.robotsIndex,follow:s.robotsFollow,"max-image-preview":"large","max-snippet":-1,"max-video-preview":-1} },
    verification: { ...(s.googleVerification ? {google:s.googleVerification}:{}), ...(s.yandexVerification ? {yandex:s.yandexVerification}:{}), ...(s.bingVerification ? {other:{"msvalidate.01":s.bingVerification}}:{}) },
  };
}

export type Seo = {seoTitle?:string|null;metaDescription?:string|null;focusKeyword?:string|null;secondaryKeywords?:string|null;canonicalUrl?:string|null;ogTitle?:string|null;ogDescription?:string|null;ogImageUrl?:string|null;twitterTitle?:string|null;twitterDescription?:string|null;twitterImageUrl?:string|null;twitterCard?:string|null;allowIndex?:boolean;allowFollow?:boolean;allowImageIndex?:boolean;allowLargePreview?:boolean;allowVideoPreview?:boolean};
export type SeoFallback = {title?:string;description?:string;canonical:string;image?:string;imageAlt?:string;twitterImageAlt?:string};

export function resolveSeo(seo: Seo, parent: Awaited<ResolvingMetadata>, fallback: SeoFallback): Metadata {
  const base = parent.metadataBase?.toString() || "https://nikosarvanitidis.com/";
  const canonical = seoUrl(seo.canonicalUrl,base) || seoUrl(fallback.canonical,base)!;
  const title = seo.seoTitle || fallback.title;
  const template = parent.title?.template;
  const brand = template?.replace("%s", "").replace(/^[\s|–—-]+|[\s|–—-]+$/g, "");
  const fullTitle = title && template && (!brand || !title.includes(brand)) ? template.replace("%s",title) : title;
  const description = seo.metaDescription || fallback.description;
  const keywords = [seo.focusKeyword,seo.secondaryKeywords].filter(Boolean).flatMap(v=>v!.split(",").map(v=>v.trim()).filter(Boolean));
  const image = seoUrl(seo.ogImageUrl,undefined,true) || seoUrl(fallback.image,undefined,true);
  const twitterImage = seoUrl(seo.twitterImageUrl,undefined,true) || seoUrl(fallback.image,undefined,true);
  const index = seo.allowIndex ?? !parent.robots?.basic?.split(/,\s*/).includes("noindex");
  const follow = seo.allowFollow ?? !parent.robots?.basic?.split(/,\s*/).includes("nofollow");
  return {
    ...(fullTitle ? {title:{absolute:fullTitle}}:{}), ...(description ? {description}:{}), ...(keywords.length ? {keywords}:{}),
    alternates:{canonical},
    openGraph:{...parent.openGraph,url:canonical,...(seo.ogTitle || (fallback.title && fullTitle) ? {title:seo.ogTitle || fullTitle}:{}),...(seo.ogDescription || (fallback.description && description) ? {description:seo.ogDescription || description}:{}),...(image ? {images:[{url:image,alt:fallback.imageAlt || "Wedding photography"}]}:{})},
    twitter:{...parent.twitter,...(seo.twitterCard ? {card:seo.twitterCard === "summary" ? "summary" as const : "summary_large_image" as const}:{}),...(seo.twitterTitle || (fallback.title && fullTitle) ? {title:seo.twitterTitle || fullTitle}:{}),...(seo.twitterDescription || (fallback.description && description) ? {description:seo.twitterDescription || description}:{}),...(twitterImage ? {images:[{url:twitterImage,alt:fallback.twitterImageAlt || fallback.imageAlt || "Wedding photography"}]}:{})},
    robots:{index,follow,noimageindex:seo.allowImageIndex===false,googleBot:{index,follow,noimageindex:seo.allowImageIndex===false,"max-image-preview":seo.allowLargePreview===false?"standard":"large","max-snippet":-1,"max-video-preview":seo.allowVideoPreview===false?0:-1}},
  };
}

export async function pageMetadata(key: string, canonical: string, parent: ResolvingMetadata) {
  const [page,inherited] = await Promise.all([prisma.page.findUnique({where:{key},include:{seo:true,sections:{where:{key:"seo-images"}}}}),parent]);
  const alts = page?.sections[0]?.content as {ogImageAlt?:string;twitterImageAlt?:string}|null;
  return resolveSeo(page?.seo || {},inherited,{canonical,imageAlt:alts?.ogImageAlt,twitterImageAlt:alts?.twitterImageAlt});
}
