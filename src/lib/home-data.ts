import prisma from "@/lib/prisma";

export async function getHomePageData() {
  const page = await prisma.page.findUnique({
    where: {
      key: "home",
    },
    include: {
      sections: {
        where: {
          enabled: true,
        },
        orderBy: {
          sortOrder: "asc",
        },
      },
      seo: true,
    },
  });

  if (!page) {
    return null;
  }

  const sectionMap = Object.fromEntries(
    page.sections.map((section) => [
      section.key,
      section.content as Record<string, unknown>,
    ])
  );

  return {
    page,
    seo: page.seo,
    sections: sectionMap,
  };
}