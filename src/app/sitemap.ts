import type { MetadataRoute } from "next";
import { crawlUrl, getCrawlSeo } from "@/lib/crawl-seo";
import prisma from "@/lib/prisma";

export const dynamic = "force-dynamic";

const publicPages = {
  home: "/", about: "/about", portfolio: "/portfolio", stories: "/stories",
  films: "/films", blog: "/blog", faq: "/faq", contact: "/contact",
  "privacy-policy": "/privacy-policy", terms: "/terms",
} as const;

// Match the category predicate in the public listing and detail loaders.
const publishedItem = {
  status: "PUBLISHED" as const,
  OR: [{ categoryId: null }, { category: { status: "PUBLISHED" as const } }],
};
const detailFields = { slug: true, canonicalUrl: true, updatedAt: true } as const;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [{ base, index }, pages] = await Promise.all([
    getCrawlSeo(),
    prisma.page.findMany({
      where: { status: "PUBLISHED", key: { in: Object.keys(publicPages) } },
      select: {
        key: true, updatedAt: true,
        seo: { select: { canonicalUrl: true, allowIndex: true, updatedAt: true } },
      },
    }),
  ]);
  const byKey = new Map(pages.map(page => [page.key, page]));
  const entries: MetadataRoute.Sitemap = [];
  for (const [key, path] of Object.entries(publicPages)) {
    const page = byKey.get(key);
    if (!page || !(page.seo?.allowIndex ?? index)) continue;
    const url = crawlUrl(base, path, page.seo?.canonicalUrl);
    if (url) {
      const lastModified = page.seo && page.seo.updatedAt > page.updatedAt ? page.seo.updatedAt : page.updatedAt;
      entries.push({ url, lastModified });
    }
  }

  const now = new Date();
  const details = await Promise.all([
    byKey.has("portfolio") ? prisma.portfolioItem.findMany({ where: { ...publishedItem, allowIndex: true }, select: detailFields, orderBy: { slug: "asc" } }) : [],
    byKey.has("stories") ? prisma.story.findMany({ where: { ...publishedItem, allowIndex: true }, select: detailFields, orderBy: { slug: "asc" } }) : [],
    byKey.has("films") ? prisma.film.findMany({ where: { ...publishedItem, allowIndex: true }, select: detailFields, orderBy: { slug: "asc" } }) : [],
    byKey.has("blog") ? prisma.blogPost.findMany({
      where: {
        ...publishedItem, allowIndex: true,
        AND: [
          { OR: [{ publishedAt: null }, { publishedAt: { lte: now } }] },
          { OR: [{ scheduledAt: null }, { scheduledAt: { lte: now } }] },
        ],
      },
      select: detailFields, orderBy: { slug: "asc" },
    }) : [],
  ]);
  const roots = ["/portfolio", "/stories", "/films", "/blog"];
  for (const [i, items] of details.entries()) {
    for (const item of items) {
      if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/i.test(item.slug)) continue;
      const url = crawlUrl(base, `${roots[i]}/${item.slug}`, item.canonicalUrl);
      if (url) entries.push({ url, lastModified: item.updatedAt });
    }
  }
  return entries;
}
