import { defaultLetsTalkContent } from "@/lib/home-section-defaults";

export const defaultFaqHero = {
  eyebrow: "Questions & Answers",
  heading: "Frequently Asked",
  accentHeading: "Questions.",
  description: "Everything you may want to know before we begin creating your story together.",
};
export const defaultFaqCta = { ...defaultLetsTalkContent };
export const defaultFaqSeo = {
  seoTitle: "", metaDescription: "", focusKeyword: "", secondaryKeywords: "",
  canonicalUrl: "", ogTitle: "", ogDescription: "", ogImageUrl: "",
  ogImageAlt: "Wedding photography FAQ", twitterTitle: "", twitterDescription: "",
  twitterImageUrl: "", twitterImageAlt: "Wedding photography FAQ", twitterCard: "summary_large_image",
  allowIndex: true, allowFollow: true, allowImageIndex: true, allowVideoPreview: true,
  allowLargePreview: true,
};
export function faqDefaults<T extends object>(defaults: T, content?: unknown): T {
  const source = content && typeof content === "object" && !Array.isArray(content) ? content as Record<string, unknown> : {};
  return Object.fromEntries(Object.entries(defaults).map(([key, value]) => [key, typeof source[key] === typeof value ? source[key] : value])) as T;
}
export type FaqPageData = {
  hero: typeof defaultFaqHero; cta: typeof defaultFaqCta; seo: typeof defaultFaqSeo;
  published: boolean; heroEnabled: boolean; collectionEnabled: boolean; ctaEnabled: boolean;
  structuredData: boolean;
};
