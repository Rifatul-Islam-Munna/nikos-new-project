import { cache } from "react";
import prisma from "@/lib/prisma";

export const getAboutPageData = cache(async (includeDisabled = false) => {
  const page = await prisma.page.findUnique({
    where: { key: "about" },
    include: {
      sections: { where: includeDisabled ? undefined : { enabled: true }, orderBy: { sortOrder: "asc" } },
      seo: true,
    },
  });
  if (!page) return null;
  const disabled = includeDisabled
    ? page.sections.filter(section => !section.enabled)
    : await prisma.pageSection.findMany({ where: { pageId: page.id, enabled: false }, select: { key: true } });
  return {
    page,
    seo: page.seo,
    sections: Object.fromEntries(page.sections.map(section => [section.key, (section.content ?? {}) as Record<string, unknown>])),
    disabledSections: disabled.map(section => section.key),
  };
});
