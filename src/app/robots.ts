import type { MetadataRoute } from "next";
import { getCrawlSeo } from "@/lib/crawl-seo";

export const dynamic = "force-dynamic";

export default async function robots(): Promise<MetadataRoute.Robots> {
  const { base } = await getCrawlSeo();
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/api/admin"] },
    sitemap: new URL("/sitemap.xml", base).href,
  };
}
