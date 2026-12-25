import { isIP } from "node:net";
import { getGlobalSeo } from "@/lib/global-seo";
import { seoUrl } from "@/lib/global-seo-fields";
import { staticSeoMetadata } from "@/lib/seo-defaults";

export async function getCrawlSeo() {
  const settings = await getGlobalSeo();
  const configured = seoUrl(settings.canonicalDomain);
  const url = configured ? new URL(configured) : null;
  const host = url?.hostname.toLowerCase().replace(/\.$/, "") ?? "";
  const publicHost = host.includes(".") && !isIP(host) &&
    !/\.(?:localhost|local|test|invalid|example)$/.test(host);
  const base = url && publicHost ? url.origin : new URL(staticSeoMetadata.metadataBase!).origin;
  return { base, index: settings.robotsIndex };
}

export function crawlUrl(base: string, route: string, canonical?: string | null) {
  const url = new URL(route, base);
  const path = (value: URL) => value.pathname.replace(/\/+$/, "") || "/";
  const override = seoUrl(canonical, base);
  if (override) {
    const target = new URL(override);
    if (target.origin !== url.origin || target.search || path(target) !== path(url)) return null;
  }
  return url.origin + path(url);
}
