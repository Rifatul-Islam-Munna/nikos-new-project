export const globalSeoFields = {
  defaultTitle: "", titleTemplate: "", defaultDescription: "", defaultKeywords: "",
  canonicalDomain: "", defaultOgTitle: "", defaultOgDescription: "", defaultOgImageUrl: "",
  twitterCard: "summary_large_image", twitterSite: "", twitterCreator: "",
  siteName: "", authorName: "", publisherName: "", robotsIndex: true, robotsFollow: true,
  googleVerification: "", bingVerification: "", yandexVerification: "",
};
export type GlobalSeoFields = typeof globalSeoFields;

export function seoUrl(value: string | null | undefined, base?: string, image = false): string | undefined {
  if (!value || /[\u0000-\u0020\\]/.test(value) || value.startsWith("//")) return undefined;
  try {
    if (value.startsWith("/") && !base && image) return value.split("/").includes("..") ? undefined : value;
    const url = new URL(value, base);
    if (!["https:", "http:"].includes(url.protocol) || url.username || url.password) return undefined;
    if (!image) { url.protocol = "https:"; url.hash = ""; url.pathname = url.pathname.replace(/\/{2,}/g, "/"); }
    return url.toString();
  } catch { return undefined; }
}

export function normalizeGlobalSeo(row: Record<string, unknown> | null): GlobalSeoFields {
  return Object.fromEntries(Object.entries(globalSeoFields).map(([key, fallback]) => {
    const value = row?.[key as keyof GlobalSeoFields];
    return [key, typeof value === typeof fallback ? value : fallback];
  })) as GlobalSeoFields;
}
