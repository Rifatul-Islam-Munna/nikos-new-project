"use server";

import { revalidatePath } from "next/cache";

import { defaultWeddingFilmsContent, defaultGreeceDestinationsContent, defaultPortfolioPreviewContent, defaultTestimonialsContent, defaultAwardsContent, defaultLetsTalkContent } from "@/lib/home-section-defaults";

import prisma from "@/lib/prisma";
import { getCurrentAdmin } from "@/lib/admin-auth";
import { Prisma } from "@/generated/prisma/client";

/* =========================================================
   HERO SLIDER
========================================================= */

export type AdminHeroSlide = {
  image: string;
  imageAlt?: string;
  eyebrow?: string;
  titleLine1?: string;
  titleLine2?: string;
  locationText?: string;
  buttonText?: string;
  buttonUrl?: string;
  enabled?: boolean;
};

export type AdminHeroContent = {
  autoplay: boolean;
  autoplayDelay: number;
  showArrows: boolean;
  showDots: boolean;
  scrollText: string;
  slides: AdminHeroSlide[];
};

export async function saveHomeHero(
  data: AdminHeroContent
) {
  const admin = await getCurrentAdmin();

  if (!admin) {
    return {
      success: false,
      message: "Unauthorized.",
    };
  }

  const page = await prisma.page.findUnique({
    where: {
      key: "home",
    },
  });

  if (!page) {
    return {
      success: false,
      message: "Home page not found.",
    };
  }

  if (!data.slides || data.slides.length === 0) {
    return {
      success: false,
      message: "At least one hero slide is required.",
    };
  }

  await prisma.pageSection.upsert({
    where: {
      pageId_key: {
        pageId: page.id,
        key: "hero",
      },
    },

    update: {
      label: "Hero",
      sectionType: "hero",
      enabled: true,
      content: data,
    },

    create: {
      pageId: page.id,
      key: "hero",
      label: "Hero",
      sectionType: "hero",
      enabled: true,
      sortOrder: 0,
      content: data,
    },
  });

  revalidatePath("/");
  revalidatePath("/admin/pages/home");

  return {
    success: true,
    message: "Hero slider saved successfully.",
  };
}

/* =========================================================
   LOVE STORY
========================================================= */

export type AdminLoveStoryContent = {
  eyebrow: string;

  headingLine1: string;
  headingLine2: string;
  headingLine3Prefix: string;
  headingLine3Accent: string;

  description: string;

  buttonText: string;
  buttonUrl: string;

  mainImage: string;
  mainImageAlt: string;
  mainLink: string;
  mainLocation: string;
  mainTitle: string;

  topImage: string;
  topImageAlt: string;
  topLink: string;
  topLocation: string;
  topTitle: string;

  bottomImage: string;
  bottomImageAlt: string;
  bottomLink: string;
  bottomLocation: string;
  bottomTitle: string;
};

export async function saveHomeLoveStory(
  data: AdminLoveStoryContent
) {
  const admin = await getCurrentAdmin();

  if (!admin) {
    return {
      success: false,
      message: "Unauthorized.",
    };
  }

  const page = await prisma.page.findUnique({
    where: {
      key: "home",
    },
  });

  if (!page) {
    return {
      success: false,
      message: "Home page not found.",
    };
  }

  await prisma.pageSection.upsert({
    where: {
      pageId_key: {
        pageId: page.id,
        key: "love-story",
      },
    },

    update: {
      label: "Love Story",
      sectionType: "love-story",
      enabled: true,
      content: data,
    },

    create: {
      pageId: page.id,
      key: "love-story",
      label: "Love Story",
      sectionType: "love-story",
      enabled: true,
      sortOrder: 1,
      content: data,
    },
  });

  revalidatePath("/");
  revalidatePath("/admin/pages/home");

  return {
    success: true,
    message: "Love Story saved successfully.",
  };
}

/* =========================================================
   QUOTE BANNER
========================================================= */

export type AdminQuoteContent = {
  quote: string;
  backgroundImage: string;
  backgroundImageAlt: string;
};

export async function saveHomeQuote(
  data: AdminQuoteContent
) {
  const admin = await getCurrentAdmin();

  if (!admin) {
    return {
      success: false,
      message: "Unauthorized.",
    };
  }

  const page = await prisma.page.findUnique({
    where: {
      key: "home",
    },
  });

  if (!page) {
    return {
      success: false,
      message: "Home page not found.",
    };
  }

  await prisma.pageSection.upsert({
    where: {
      pageId_key: {
        pageId: page.id,
        key: "quote",
      },
    },

    update: {
      label: "Quote",
      sectionType: "quote",
      enabled: true,
      content: data,
    },

    create: {
      pageId: page.id,
      key: "quote",
      label: "Quote",
      sectionType: "quote",
      enabled: true,
      sortOrder: 2,
      content: data,
    },
  });

  revalidatePath("/");
  revalidatePath("/admin/pages/home");

  return {
    success: true,
    message: "Quote Banner saved successfully.",
  };
}

/* =========================================================
   ABOUT PREVIEW
========================================================= */

export type AdminAboutPreviewContent = {
  eyebrow: string;

  headingLine1: string;
  headingLine2: string;

  description: string;

  buttonText: string;
  buttonUrl: string;

  image: string;
  imageAlt: string;
};

export async function saveHomeAboutPreview(
  data: AdminAboutPreviewContent
) {
  const admin = await getCurrentAdmin();

  if (!admin) {
    return {
      success: false,
      message: "Unauthorized.",
    };
  }

  const page = await prisma.page.findUnique({
    where: {
      key: "home",
    },
  });

  if (!page) {
    return {
      success: false,
      message: "Home page not found.",
    };
  }

  await prisma.pageSection.upsert({
    where: {
      pageId_key: {
        pageId: page.id,
        key: "about-preview",
      },
    },

    update: {
      label: "About Preview",
      sectionType: "about-preview",
      enabled: true,
      content: data,
    },

    create: {
      pageId: page.id,
      key: "about-preview",
      label: "About Preview",
      sectionType: "about-preview",
      enabled: true,
      sortOrder: 3,
      content: data,
    },
  });

  revalidatePath("/");
  revalidatePath("/admin/pages/home");

  return {
    success: true,
    message: "About Preview saved successfully.",
  };
}
// Server Actions are public endpoints; validate the JSON before persisting it.
function validHomeContent(data: unknown, template: Record<string, unknown>): boolean {
  if (!data || typeof data !== "object" || Array.isArray(data)) return false;
  const value = data as Record<string, unknown>;
  return Object.entries(template).every(([key, example]) => {
    const field = value[key];
    if (Array.isArray(example)) {
      return Array.isArray(field) && field.every(item => validHomeContent(item, example[0]));
    }
    if (typeof field !== typeof example) return false;
    if (typeof field === "string" && ["buttonUrl", "link"].includes(key)) {
      return field === "" || /^\/(?!\/)/.test(field) || /^https?:\/\//i.test(field);
    }
    if (typeof field === "string" && ["image", "coverImage"].includes(key)) {
      return (value.enabled === false && field === "") || /^\/(?!\/)/.test(field);
    }
    return true;
  });
}

export type AdminWeddingFilmsContent = typeof import("@/lib/home-section-defaults").defaultWeddingFilmsContent;

export async function saveHomeWeddingFilms(data: AdminWeddingFilmsContent) {
  const admin = await getCurrentAdmin();
  if (!admin) return { success: false, message: "Unauthorized." };

  if (!validHomeContent(data, defaultWeddingFilmsContent)) {
    return { success: false, message: "Please complete the section fields. Enabled images must use a local image URL; links must use a site path or http(s) URL." };
  }

  const page = await prisma.page.findUnique({ where: { key: "home" } });
  if (!page) return { success: false, message: "Home page not found." };

  await prisma.pageSection.upsert({
    where: { pageId_key: { pageId: page.id, key: "wedding-films" } },
    update: { label: "Wedding Films", sectionType: "wedding-films", enabled: true, sortOrder: 4, content: data },
    create: { pageId: page.id, key: "wedding-films", label: "Wedding Films", sectionType: "wedding-films", enabled: true, sortOrder: 4, content: data },
  });

  revalidatePath("/");
  revalidatePath("/admin/pages/home");
  return { success: true, message: "Wedding Films saved successfully." };
}

export type AdminGreeceDestinationsContent = typeof import("@/lib/home-section-defaults").defaultGreeceDestinationsContent;

export async function saveHomeGreeceDestinations(data: AdminGreeceDestinationsContent) {
  const admin = await getCurrentAdmin();
  if (!admin) return { success: false, message: "Unauthorized." };

  if (!validHomeContent(data, defaultGreeceDestinationsContent)) {
    return { success: false, message: "Please complete the section fields. Enabled images must use a local image URL; links must use a site path or http(s) URL." };
  }

  const page = await prisma.page.findUnique({ where: { key: "home" } });
  if (!page) return { success: false, message: "Home page not found." };

  await prisma.pageSection.upsert({
    where: { pageId_key: { pageId: page.id, key: "greece-destinations" } },
    update: { label: "Greece Destinations", sectionType: "greece-destinations", enabled: true, sortOrder: 5, content: data },
    create: { pageId: page.id, key: "greece-destinations", label: "Greece Destinations", sectionType: "greece-destinations", enabled: true, sortOrder: 5, content: data },
  });

  revalidatePath("/");
  revalidatePath("/admin/pages/home");
  return { success: true, message: "Greece Destinations saved successfully." };
}

export type AdminPortfolioPreviewContent = typeof import("@/lib/home-section-defaults").defaultPortfolioPreviewContent;

export async function saveHomePortfolioPreview(data: AdminPortfolioPreviewContent) {
  const admin = await getCurrentAdmin();
  if (!admin) return { success: false, message: "Unauthorized." };

  if (!validHomeContent(data, defaultPortfolioPreviewContent)) {
    return { success: false, message: "Please complete the section fields. Enabled images must use a local image URL; links must use a site path or http(s) URL." };
  }

  const page = await prisma.page.findUnique({ where: { key: "home" } });
  if (!page) return { success: false, message: "Home page not found." };

  await prisma.pageSection.upsert({
    where: { pageId_key: { pageId: page.id, key: "portfolio-preview" } },
    update: { label: "Portfolio Preview", sectionType: "portfolio-preview", enabled: true, sortOrder: 6, content: data },
    create: { pageId: page.id, key: "portfolio-preview", label: "Portfolio Preview", sectionType: "portfolio-preview", enabled: true, sortOrder: 6, content: data },
  });

  revalidatePath("/");
  revalidatePath("/admin/pages/home");
  return { success: true, message: "Portfolio Preview saved successfully." };
}

export type AdminTestimonialsContent = typeof import("@/lib/home-section-defaults").defaultTestimonialsContent;

export async function saveHomeTestimonials(data: AdminTestimonialsContent) {
  const admin = await getCurrentAdmin();
  if (!admin) return { success: false, message: "Unauthorized." };

  if (!validHomeContent(data, defaultTestimonialsContent)) {
    return { success: false, message: "Please complete the section fields. Enabled images must use a local image URL; links must use a site path or http(s) URL." };
  }

  const page = await prisma.page.findUnique({ where: { key: "home" } });
  if (!page) return { success: false, message: "Home page not found." };

  await prisma.pageSection.upsert({
    where: { pageId_key: { pageId: page.id, key: "testimonials" } },
    update: { label: "Testimonials", sectionType: "testimonials", enabled: true, sortOrder: 7, content: data },
    create: { pageId: page.id, key: "testimonials", label: "Testimonials", sectionType: "testimonials", enabled: true, sortOrder: 7, content: data },
  });

  revalidatePath("/");
  revalidatePath("/admin/pages/home");
  return { success: true, message: "Testimonials saved successfully." };
}

export type AdminAwardsContent = typeof import("@/lib/home-section-defaults").defaultAwardsContent;

export async function saveHomeAwards(data: AdminAwardsContent) {
  const admin = await getCurrentAdmin();
  if (!admin) return { success: false, message: "Unauthorized." };

  if (!validHomeContent(data, defaultAwardsContent)) {
    return { success: false, message: "Please complete the section fields. Enabled images must use a local image URL; links must use a site path or http(s) URL." };
  }

  const page = await prisma.page.findUnique({ where: { key: "home" } });
  if (!page) return { success: false, message: "Home page not found." };

  await prisma.pageSection.upsert({
    where: { pageId_key: { pageId: page.id, key: "awards" } },
    update: { label: "Awards Strip", sectionType: "awards", enabled: true, sortOrder: 8, content: data },
    create: { pageId: page.id, key: "awards", label: "Awards Strip", sectionType: "awards", enabled: true, sortOrder: 8, content: data },
  });

  revalidatePath("/");
  revalidatePath("/admin/pages/home");
  return { success: true, message: "Awards Strip saved successfully." };
}

export type AdminLetsTalkContent = typeof import("@/lib/home-section-defaults").defaultLetsTalkContent;

export async function saveHomeLetsTalk(data: AdminLetsTalkContent) {
  const admin = await getCurrentAdmin();
  if (!admin) return { success: false, message: "Unauthorized." };

  if (!validHomeContent(data, defaultLetsTalkContent)) {
    return { success: false, message: "Please complete the section fields. Enabled images must use a local image URL; links must use a site path or http(s) URL." };
  }

  const page = await prisma.page.findUnique({ where: { key: "home" } });
  if (!page) return { success: false, message: "Home page not found." };

  await prisma.pageSection.upsert({
    where: { pageId_key: { pageId: page.id, key: "lets-talk" } },
    update: { label: "Let's Talk CTA", sectionType: "lets-talk", enabled: true, sortOrder: 9, content: data },
    create: { pageId: page.id, key: "lets-talk", label: "Let's Talk CTA", sectionType: "lets-talk", enabled: true, sortOrder: 9, content: data },
  });

  revalidatePath("/");
  revalidatePath("/admin/pages/home");
  return { success: true, message: "Let's Talk CTA saved successfully." };
}

export async function saveHomePageSettings(form: FormData) {
  const fail = (message: string) => ({ success: false as const, message });
  if (!(await getCurrentAdmin())) return fail("Unauthorized.");
  if (!(form instanceof FormData)) return fail("Invalid Home settings.");
  const limits = {
    title: 160, status: 12, seoTitle: 200, metaDescription: 1000,
    focusKeyword: 200, secondaryKeywords: 1000, canonicalUrl: 2048,
    ogTitle: 200, ogDescription: 1000, ogImageUrl: 2048,
    twitterTitle: 200, twitterDescription: 1000, twitterImageUrl: 2048,
    twitterCard: 32, schemaType: 80, customSchemaJson: 20000,
  } as const;
  const values = {} as Record<keyof typeof limits, string>;
  for (const key of Object.keys(limits) as (keyof typeof limits)[]) {
    const entries = form.getAll(key);
    const value = entries[0] ?? "";
    if (entries.length > 1 || typeof value !== "string" || value.length > limits[key] || value.includes("\0")) return fail("Invalid or oversized Home settings.");
    values[key] = value.trim();
  }
  const flagNames = ["showInNav", "showInFooter", "allowIndex", "allowFollow", "allowImageIndex", "allowVideoPreview", "allowLargePreview"] as const;
  const flags = {} as Record<(typeof flagNames)[number], boolean>;
  for (const key of flagNames) {
    const entries = form.getAll(key);
    if (entries.length > 1 || (entries.length === 1 && entries[0] !== "on")) return fail("Invalid Home settings checkbox.");
    flags[key] = entries.length === 1;
  }
  const { title, status, canonicalUrl, twitterCard, schemaType, customSchemaJson, ...text } = values;
  if (!title || (status !== "PUBLISHED" && status !== "DRAFT" && status !== "ARCHIVED")) return fail("Enter a page title and valid publication status.");
  if (twitterCard && twitterCard !== "summary" && twitterCard !== "summary_large_image") return fail("Choose a supported Twitter card.");
  if (schemaType && !/^[A-Za-z][A-Za-z0-9]*$/.test(schemaType)) return fail("Enter a valid schema type name.");
  function validUrl(value: string, image = false) {
    if (!value) return true;
    if (/[\s\\<>\x00-\x1f\x7f]/.test(value)) return false;
    if (image && /^\/(?!\/)/.test(value)) return !/(?:^|\/)(?:\.|%2e){1,2}(?:\/|$)/i.test(value.split(/[?#]/)[0]);
    const parsed = URL.parse(value);
    return /^https?:\/\//i.test(value) && !!parsed && !parsed.username && !parsed.password &&
      (image || (!parsed.search && !parsed.hash)) && ["http:", "https:"].includes(parsed.protocol);
  }
  if (!validUrl(canonicalUrl)) return fail("Use an absolute HTTP(S) canonical URL without a query or fragment.");
  if (!validUrl(text.ogImageUrl, true) || !validUrl(text.twitterImageUrl, true)) return fail("Use a site path or HTTP(S) URL for social images.");

  let schema: Prisma.InputJsonValue | typeof Prisma.DbNull = Prisma.DbNull;
  if (customSchemaJson) {
    try {
      const parsed = JSON.parse(customSchemaJson);
      if (!parsed || typeof parsed !== "object") return fail("Custom schema JSON must be an object or array.");
      schema = parsed;
    } catch { return fail("Custom schema JSON is invalid."); }
  }

  const { showInNav, showInFooter, ...seoFlags } = flags;
  const seo = {
    ...text, ...seoFlags, canonicalUrl: canonicalUrl || null,
    twitterCard: twitterCard || null, schemaType: schemaType || null, customSchemaJson: schema,
  };
  try {
    const saved = await prisma.$transaction(async tx => {
      const page = await tx.page.findUnique({ where: { key: "home" }, select: { id: true } });
      if (!page) return false;
      await tx.page.update({ where: { id: page.id }, data: { title, status, showInNav, showInFooter } });
      await tx.pageSeo.upsert({ where: { pageId: page.id }, update: seo, create: { pageId: page.id, ...seo } });
      return true;
    });
    if (!saved) return fail("Home page not found.");
    revalidatePath("/");
    revalidatePath("/admin/pages/home");
    return { success: true as const, message: "Home page settings and SEO saved." };
  } catch { return fail("Home page settings could not be saved."); }
}
