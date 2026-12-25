import "dotenv/config";
import { hash } from "bcryptjs";
import { PrismaPg } from "@prisma/adapter-pg";
import type { Prisma } from "../src/generated/prisma/client";
import {
  AdminRole,
  AdminStatus,
  ContentStatus,
  PrismaClient,
  StorageProvider,
  VideoSourceType,
} from "../src/generated/prisma/client";

const DATABASE_URL =
  process.env.DATABASE_DIRECT_URL?.trim() || process.env.DATABASE_URL?.trim();

if (!DATABASE_URL) {
  throw new Error("Set DATABASE_URL or DATABASE_DIRECT_URL before running the seed.");
}

const adapter = new PrismaPg({
  connectionString: DATABASE_URL,
});

const prisma = new PrismaClient({
  adapter,
});

const adminUsername = process.env.ADMIN_INITIAL_USERNAME ?? "";
const adminEmail = process.env.ADMIN_INITIAL_EMAIL ?? "";
const adminPassword = process.env.ADMIN_INITIAL_PASSWORD ?? "";

if (!adminUsername || !adminEmail || !adminPassword) {
  throw new Error(
    "ADMIN_INITIAL_USERNAME, ADMIN_INITIAL_EMAIL and ADMIN_INITIAL_PASSWORD must be set in .env"
  );
}

async function seedAdmin() {
  console.log("→ Seeding Super Admin...");

  const passwordHash: string = await hash(adminPassword, 12);

  const existingByEmail = await prisma.adminUser.findUnique({
    where: {
      email: adminEmail,
    },
  });

  if (existingByEmail) {
    await prisma.adminUser.update({
      where: {
        id: existingByEmail.id,
      },
      data: {
        username: adminUsername,
        passwordHash,
        role: AdminRole.SUPER_ADMIN,
        status: AdminStatus.ACTIVE,
      },
    });

    console.log("  ✓ Existing admin updated");
    return;
  }

  const existingByUsername = await prisma.adminUser.findUnique({
    where: {
      username: adminUsername,
    },
  });

  if (existingByUsername) {
    await prisma.adminUser.update({
      where: {
        id: existingByUsername.id,
      },
      data: {
        email: adminEmail,
        passwordHash,
        role: AdminRole.SUPER_ADMIN,
        status: AdminStatus.ACTIVE,
      },
    });

    console.log("  ✓ Existing admin updated");
    return;
  }

  await prisma.adminUser.create({
    data: {
      name: "Nikos Website Administrator",
      username: adminUsername,
      email: adminEmail,
      passwordHash,
      role: AdminRole.SUPER_ADMIN,
      status: AdminStatus.ACTIVE,
    },
  });

  console.log("  ✓ Super Admin created");
}

async function seedSiteSettings() {
  console.log("→ Seeding Site Settings...");

  await prisma.siteSetting.upsert({
    where: {
      id: "site",
    },
    update: {},
    create: {
      id: "site",

      siteName: "Nikos Arvanitidis Photography",
      photographerName: "Nikos Arvanitidis",

      phone: "+30 6944 333683",
      phoneHref: "tel:+306944333683",

      email: "info@nikosarvanitidis.com",
      emailHref: "mailto:info@nikosarvanitidis.com",

      address: "El. Venizelou 23, Thessaloniki",

      textLogoEnabled: true,
      textLogoPrimary: "NA",
      textLogoSecondary: "Nikos Arvanitidis Photography",

      facebookUrl: "https://www.facebook.com/arvnick",
      instagramUrl: "https://www.instagram.com/arvnick/",

      stickyHeaderEnabled: true,
      stickyHeaderOffset: 20,

      defaultOgImageUrl: "/images/home/hero.jpg",
      defaultCtaImageUrl: "/images/home/cta.jpg",

      copyrightText:
        "© Nikos Arvanitidis Photography. All rights reserved.",
    },
  });

  console.log("  ✓ Site Settings ready");
}

async function seedGlobalSeo() {
  console.log("→ Seeding Global SEO...");

  await prisma.globalSeoSetting.upsert({
    where: {
      id: "global",
    },
    update: {},
    create: {
      id: "global",

      defaultTitle:
        "Wedding Photographer Greece & Europe | Nikos Arvanitidis",

      titleTemplate: "%s | Nikos Arvanitidis",

      defaultDescription:
        "Award-winning wedding photographer based in Greece, available across Europe and worldwide for luxury destination weddings, editorial photography and timeless wedding stories.",

      defaultKeywords:
        "wedding photographer Greece, destination wedding photographer Greece, luxury wedding photographer Europe, Santorini wedding photographer, Mykonos wedding photographer, Thessaloniki wedding photographer",

      canonicalDomain: "https://nikosarvanitidis.com",

      defaultOgTitle:
        "Nikos Arvanitidis Photography",

      defaultOgDescription:
        "Wedding and editorial photography across Greece, Europe and worldwide.",

      defaultOgImageUrl: "/images/home/hero.jpg",

      twitterCard: "summary_large_image",

      siteName: "Nikos Arvanitidis Photography",
      authorName: "Nikos Arvanitidis",
      publisherName: "Nikos Arvanitidis Photography",

      robotsIndex: true,
      robotsFollow: true,

      sitemapEnabled: true,

      serviceAreas: [
        "Thessaloniki",
        "Athens",
        "Santorini",
        "Mykonos",
        "Sifnos",
        "Crete",
        "Greece",
        "Italy",
        "France",
        "Spain",
        "Portugal",
        "Switzerland",
        "United Kingdom",
        "Dubai",
        "Europe",
        "Worldwide",
      ],
    },
  });

  console.log("  ✓ Global SEO ready");
}

async function seedStorageSettings() {
  console.log("→ Seeding Storage Settings...");

  await prisma.storageSetting.upsert({
    where: {
      id: "storage",
    },
    update: {},
    create: {
      id: "storage",

      activeProvider: StorageProvider.LOCAL,

      localBasePath: "/public",
      localImageFolder: "/images",
      localVideoFolder: "/videos",
      localMediaFolder: "/media",

      imageWebpEnabled: true,
      imageAvifEnabled: false,
      preserveOriginal: true,
      stripMetadata: true,

      maxImageWidth: 2560,
      imageQuality: 85,

      maxImageUploadMb: 20,
      maxVideoUploadMb: 500,

      allowedImageFormats: [
        "jpg",
        "jpeg",
        "png",
        "webp",
        "avif",
      ],

      allowedVideoFormats: [
        "mp4",
        "webm",
        "mov",
      ],
    },
  });

  console.log("  ✓ Storage Settings ready");
}

type SeedPage = {
  key: string;
  title: string;
  slug: string;
  pageType: string;
  showInNav: boolean;
  showInFooter: boolean;

  seo: {
    seoTitle: string;
    metaDescription: string;
    focusKeyword?: string;
    canonicalUrl: string;
    schemaType: string;
  };

  sections: Array<{
    key: string;
    label: string;
    type: string;
    content: Prisma.InputJsonObject;
  }>;
};

const pages: SeedPage[] = [
  {
    key: "home",
    title: "Home",
    slug: "/",
    pageType: "Main Page",
    showInNav: false,
    showInFooter: false,

    seo: {
      seoTitle:
        "Wedding Photographer Greece & Europe | Nikos Arvanitidis",

      metaDescription:
        "Award-winning wedding photographer based in Greece, available across Europe and worldwide for luxury destination weddings, editorial photography and timeless wedding stories.",

      focusKeyword: "Wedding Photographer Greece",

      canonicalUrl:
        "https://nikosarvanitidis.com",

      schemaType: "WebPage",
    },

    sections: [
      {
  key: "hero",
  label: "Hero",
  type: "hero",
  content: {
    autoplay: true,
    autoplayDelay: 6000,
    showArrows: true,
    showDots: true,
    scrollText: "Scroll To Discover",

    slides: [
      {
        image: "/images/home/hero.jpg",
        imageAlt:
          "Nikos Arvanitidis destination wedding photography",
        eyebrow: "Destination Wedding Photographer",
        titleLine1: "Nikos",
        titleLine2: "Arvanitidis",
        locationText: "Based in Greece",
        buttonText: "View The Stories",
        buttonUrl: "/stories",
        enabled: true,
      },

      {
        image: "/images/home/story-main.jpg",
        imageAlt:
          "Luxury destination wedding photography Greece",
        eyebrow: "Stories Of Love",
        titleLine1: "Timeless",
        titleLine2: "Moments",
        locationText: "Greece & Worldwide",
        buttonText: "Discover Stories",
        buttonUrl: "/stories",
        enabled: true,
      },

      {
        image: "/images/home/greece.jpg",
        imageAlt:
          "Destination photography in Greece",
        eyebrow: "Destination Photography",
        titleLine1: "Across",
        titleLine2: "Greece",
        locationText: "Europe & Worldwide",
        buttonText: "View Portfolio",
        buttonUrl: "/portfolio",
        enabled: true,
      },
    ],
  },
},

      {
  key: "love-story",
  label: "Love Story",
  type: "love-story",

  content: {
    eyebrow: "Love. Light. Story.",

    headingLine1: "Your Love.",
    headingLine2: "Your Place.",
    headingLine3Prefix: "Your",
    headingLine3Accent: "Story.",

    description:
      "We capture the real moments, the raw emotions and the beautiful details that make your day uniquely yours. Timeless imagery for the most important story you'll ever live.",

    buttonText: "Explore More",
    buttonUrl: "/stories",

    mainImage: "/images/home/story-main.jpg",
    mainImageAlt: "Stefanos and Konstantina wedding",
    mainLink: "/stories/konstantinos-georgia",
    mainLocation: "Sifnos",
    mainTitle: "Stefanos & Konstantina",

    topImage: "/images/home/story-top.jpg",
    topImageAlt: "Giorgos and Sissy wedding",
    topLink: "/stories/stefanos-konstantina",
    topLocation: "Spetses",
    topTitle: "Giorgos & Sissy",

    bottomImage: "/images/home/story-bottom.jpg",
    bottomImageAlt: "Johan and Sanje wedding",
    bottomLink: "/stories/nikos-iro",
    bottomLocation: "Athens Riviera",
    bottomTitle: "Johan & Sanje",
  },
},

      {
        key: "quote",
        label: "Quote",
        type: "quote",
        content: {
          backgroundImage:
            "/images/home/quote-banner.jpg",
        },
      },

      {
        key: "about-preview",
        label: "About Preview",
        type: "about-preview",
        content: {
          image:
            "/images/home/about-nikos-landscape.jpg",

          buttonText: "About Nikos",
          buttonUrl: "/about",
        },
      },

      {
        key: "films",
        label: "Wedding Films",
        type: "films",
        content: {
          heading: "Wedding Films",
        },
      },

      {
        key: "greece",
        label: "Greece",
        type: "image-content",
        content: {
          image: "/images/home/greece.jpg",
        },
      },

      {
        key: "portfolio",
        label: "Portfolio Preview",
        type: "portfolio",
        content: {
          images: [
            "/images/home/portfolio-1.jpg",
            "/images/home/portfolio-2.jpg",
            "/images/home/portfolio-3.jpg",
            "/images/home/portfolio-4.jpg",
            "/images/home/portfolio-5.jpg",
            "/images/home/portfolio-6.jpg",
          ],
        },
      },

      {
        key: "testimonials",
        label: "Testimonials",
        type: "testimonials",
        content: {},
      },

      {
        key: "awards",
        label: "Awards",
        type: "awards",
        content: {},
      },

      {
        key: "cta",
        label: "CTA",
        type: "cta",
        content: {
          image: "/images/home/cta.jpg",
          buttonText: "Let's Talk",
          buttonUrl: "/contact",
        },
      },
    ],
  },

  {
    key: "about",
    title: "About",
    slug: "/about",
    pageType: "Main Page",
    showInNav: true,
    showInFooter: true,

    seo: {
      seoTitle:
        "About Nikos Arvanitidis | Wedding Photographer Greece",

      metaDescription:
        "Meet Nikos Arvanitidis, a wedding and editorial photographer based in Greece and available across Europe and worldwide.",

      focusKeyword:
        "Wedding Photographer Greece",

      canonicalUrl:
        "https://nikosarvanitidis.com/about",

      schemaType: "AboutPage",
    },

    sections: [
      {
        key: "hero",
        label: "About Hero",
        type: "hero",
        content: {
          eyebrow: "About Nikos",
          heading: "The Story Behind The Lens",

          image:
            "/images/about/about-main-landscape.png",
        },
      },

      {
        key: "biography",
        label: "Biography",
        type: "content",
        content: {
          heading: "Nikos Arvanitidis",

          subheading:
            "Wedding & Editorial Photographer",
        },
      },

      {
        key: "philosophy",
        label: "Photography Philosophy",
        type: "content",
        content: {
          heading:
            "An Honest Approach To Storytelling",
        },
      },

      {
        key: "editorial-images",
        label: "Editorial Images",
        type: "gallery",
        content: {
          images: [
            "/images/about/follow-1.jpg",
            "/images/about/follow-2.jpg",
            "/images/about/follow-3.jpg",
          ],
        },
      },

      {
        key: "quote",
        label: "Quote",
        type: "quote",
        content: {
          author: "Nikos Arvanitidis",
        },
      },

      {
        key: "values",
        label: "Experience & Values",
        type: "values",
        content: {
          items: [
            "Emotion",
            "Timelessness",
            "Editorial Perspective",
            "Natural Experience",
          ],
        },
      },

      {
        key: "destination",
        label: "Destination Availability",
        type: "content",
        content: {
          heading:
            "Available Across Greece, Europe & Worldwide",
        },
      },

      {
        key: "cta",
        label: "CTA",
        type: "cta",
        content: {
          image: "/images/home/cta.jpg",
          heading:
            "Let’s Create Something Timeless",
          buttonText: "Let’s Talk",
          buttonUrl: "/contact",
        },
      },
    ],
  },

  {
    key: "portfolio",
    title: "Portfolio",
    slug: "/portfolio",
    pageType: "Collection Page",
    showInNav: true,
    showInFooter: true,

    seo: {
      seoTitle:
        "Wedding Photography Portfolio Greece | Nikos Arvanitidis",

      metaDescription:
        "Explore the photography portfolio of Nikos Arvanitidis featuring weddings, fashion, travel, editorial and visual stories across Greece and Europe.",

      focusKeyword:
        "Wedding Photography Portfolio Greece",

      canonicalUrl:
        "https://nikosarvanitidis.com/portfolio",

      schemaType: "CollectionPage",
    },

    sections: [
      {
        key: "hero",
        label: "Hero",
        type: "hero",
        content: {
          eyebrow: "Selected Work",
          heading: "Portfolio",
        },
      },

      {
        key: "categories",
        label: "Portfolio Categories",
        type: "collection",
        content: {
          heading: "Explore The Portfolio",
        },
      },

      {
        key: "display-settings",
        label: "Display Settings",
        type: "settings",
        content: {
          columns: 2,
        },
      },

      {
        key: "statement",
        label: "Editorial Statement",
        type: "quote",
        content: {},
      },

      {
        key: "destination",
        label: "Destination",
        type: "content",
        content: {},
      },

      {
        key: "cta",
        label: "CTA",
        type: "cta",
        content: {
          image: "/images/home/cta.jpg",
          buttonUrl: "/contact",
        },
      },
    ],
  },

  {
    key: "stories",
    title: "Stories",
    slug: "/stories",
    pageType: "Collection Page",
    showInNav: true,
    showInFooter: true,

    seo: {
      seoTitle:
        "Wedding Stories Greece & Europe | Nikos Arvanitidis",

      metaDescription:
        "Explore wedding stories, destination celebrations and timeless photography by Nikos Arvanitidis across Greece, Europe and worldwide.",

      focusKeyword: "Wedding Stories Greece",

      canonicalUrl:
        "https://nikosarvanitidis.com/stories",

      schemaType: "CollectionPage",
    },

    sections: [
      {
        key: "hero",
        label: "Stories Hero",
        type: "hero",
        content: {
          heading: "Stories",
          image: "/images/stories/story-hero.jpg",
        },
      },

      {
        key: "collection",
        label: "Stories Collection",
        type: "collection",
        content: {
          heading: "Selected Stories",
        },
      },

      {
        key: "display-settings",
        label: "Display Settings",
        type: "settings",
        content: {},
      },

      {
        key: "category-filter",
        label: "Category Filter",
        type: "filters",
        content: {},
      },

      {
        key: "statement",
        label: "Editorial Statement",
        type: "quote",
        content: {},
      },

      {
        key: "destination",
        label: "Destination Stories",
        type: "content",
        content: {},
      },

      {
        key: "cta",
        label: "CTA",
        type: "cta",
        content: {
          image: "/images/home/cta.jpg",
          buttonUrl: "/contact",
        },
      },
    ],
  },

  {
    key: "films",
    title: "Films",
    slug: "/films",
    pageType: "Collection Page",
    showInNav: true,
    showInFooter: true,

    seo: {
      seoTitle:
        "Wedding Films Greece & Europe | Nikos Arvanitidis",

      metaDescription:
        "Watch cinematic wedding films and destination stories by Nikos Arvanitidis across Greece, Europe and selected international destinations.",

      focusKeyword: "Wedding Films Greece",

      canonicalUrl:
        "https://nikosarvanitidis.com/films",

      schemaType: "CollectionPage",
    },

    sections: [
      {
        key: "hero",
        label: "Films Hero",
        type: "hero",
        content: {
          heading: "Films",
          image: "/images/films/film-1.jpg",
        },
      },

      {
        key: "collection",
        label: "Film Collection",
        type: "collection",
        content: {},
      },

      {
        key: "display-settings",
        label: "Display Settings",
        type: "settings",
        content: {},
      },

      {
        key: "category-filters",
        label: "Category Filters",
        type: "filters",
        content: {},
      },

      {
        key: "video-behaviour",
        label: "Video Behaviour",
        type: "settings",
        content: {},
      },

      {
        key: "statement",
        label: "Cinematic Statement",
        type: "quote",
        content: {},
      },

      {
        key: "destination",
        label: "Destination Film Coverage",
        type: "content",
        content: {},
      },

      {
        key: "cta",
        label: "CTA",
        type: "cta",
        content: {
          image: "/images/home/cta.jpg",
          buttonUrl: "/contact",
        },
      },
    ],
  },

  {
    key: "blog",
    title: "Blog / Journal",
    slug: "/blog",
    pageType: "Collection Page",
    showInNav: true,
    showInFooter: true,

    seo: {
      seoTitle:
        "Wedding Photography Blog Greece | Nikos Arvanitidis",

      metaDescription:
        "Wedding inspiration, destination guides, photography advice and journal stories from Nikos Arvanitidis Photography in Greece and Europe.",

      focusKeyword:
        "Wedding Photography Blog Greece",

      canonicalUrl:
        "https://nikosarvanitidis.com/blog",

      schemaType: "Blog",
    },

    sections: [
      {
        key: "hero",
        label: "Journal Hero",
        type: "hero",
        content: {
          eyebrow: "Journal",
          heading:
            "Stories, Inspiration & Photography",
        },
      },

      {
        key: "featured",
        label: "Featured Article",
        type: "featured",
        content: {},
      },

      {
        key: "collection",
        label: "Journal Collection",
        type: "collection",
        content: {},
      },

      {
        key: "display-settings",
        label: "Article Display",
        type: "settings",
        content: {},
      },

      {
        key: "filters",
        label: "Journal Filters",
        type: "filters",
        content: {},
      },

      {
        key: "topics",
        label: "Featured Topics",
        type: "content",
        content: {},
      },

      {
        key: "newsletter",
        label: "Newsletter",
        type: "newsletter",
        content: {},
      },

      {
        key: "cta",
        label: "CTA",
        type: "cta",
        content: {
          image: "/images/home/cta.jpg",
          buttonUrl: "/contact",
        },
      },
    ],
  },

  {
    key: "faq",
    title: "FAQ",
    slug: "/faq",
    pageType: "Content Page",
    showInNav: true,
    showInFooter: true,

    seo: {
      seoTitle:
        "Wedding Photography FAQ Greece | Nikos Arvanitidis",

      metaDescription:
        "Frequently asked questions about wedding photography, destination coverage, booking, films and photo delivery with Nikos Arvanitidis Photography.",

      focusKeyword:
        "Wedding Photography FAQ Greece",

      canonicalUrl:
        "https://nikosarvanitidis.com/faq",

      schemaType: "FAQPage",
    },

    sections: [
      {
        key: "hero",
        label: "FAQ Hero",
        type: "hero",
        content: {
          eyebrow: "Questions & Answers",
          heading:
            "Frequently Asked Questions",
        },
      },

      {
        key: "collection",
        label: "FAQ Collection",
        type: "collection",
        content: {},
      },

      {
        key: "display-settings",
        label: "FAQ Display",
        type: "settings",
        content: {},
      },

      {
        key: "categories",
        label: "FAQ Categories",
        type: "filters",
        content: {},
      },

      {
        key: "search",
        label: "FAQ Search",
        type: "search",
        content: {},
      },

      {
        key: "help",
        label: "Need More Help",
        type: "content",
        content: {},
      },

      {
        key: "direct-contact",
        label: "Direct Contact",
        type: "contact",
        content: {},
      },

      {
        key: "cta",
        label: "CTA",
        type: "cta",
        content: {
          image: "/images/home/cta.jpg",
          buttonUrl: "/contact",
        },
      },
    ],
  },

  {
    key: "contact",
    title: "Contact",
    slug: "/contact",
    pageType: "Main Page",
    showInNav: true,
    showInFooter: true,

    seo: {
      seoTitle:
        "Contact Nikos Arvanitidis | Wedding Photographer Greece",

      metaDescription:
        "Contact Nikos Arvanitidis Photography for wedding, destination and editorial photography in Greece, Europe and worldwide.",

      focusKeyword:
        "Wedding Photographer Greece Contact",

      canonicalUrl:
        "https://nikosarvanitidis.com/contact",

      schemaType: "ContactPage",
    },

    sections: [
      {
        key: "hero",
        label: "Contact Hero",
        type: "hero",
        content: {
          eyebrow: "Get In Touch",
          heading:
            "Let’s Talk About Your Story",
        },
      },

      {
        key: "contact-information",
        label: "Contact Information",
        type: "contact",
        content: {
          phone: "+30 6944 333683",
          email:
            "info@nikosarvanitidis.com",
          address:
            "El. Venizelou 23, Thessaloniki",
        },
      },

      {
        key: "inquiry-form",
        label: "Inquiry Form",
        type: "form",
        content: {},
      },

      {
        key: "event-types",
        label: "Event Types",
        type: "form-options",
        content: {
          values: [
            "Wedding",
            "Destination Wedding",
            "Engagement / Couple Session",
            "Baptism",
            "Fashion / Editorial",
            "Corporate Event",
            "Other",
          ],
        },
      },

      {
        key: "form-behaviour",
        label: "Form Behaviour",
        type: "settings",
        content: {},
      },

      {
        key: "map",
        label: "Map",
        type: "map",
        content: {
          address:
            "El. Venizelou 23, Thessaloniki",
        },
      },

      {
        key: "social",
        label: "Social",
        type: "social",
        content: {},
      },

      {
        key: "whatsapp",
        label: "WhatsApp",
        type: "contact",
        content: {
          number: "+30 6944 333683",
        },
      },

      {
        key: "side-content",
        label: "Contact Side Content",
        type: "content",
        content: {},
      },
    ],
  },

  {
    key: "privacy-policy",
    title: "Privacy Policy",
    slug: "/privacy-policy",
    pageType: "Legal Page",
    showInNav: false,
    showInFooter: true,

    seo: {
      seoTitle:
        "Privacy Policy | Nikos Arvanitidis Photography",

      metaDescription:
        "Read the Privacy Policy for Nikos Arvanitidis Photography and learn how website inquiries, analytics and personal information are handled.",

      canonicalUrl:
        "https://nikosarvanitidis.com/privacy-policy",

      schemaType: "WebPage",
    },

    sections: [
      {
        key: "introduction",
        label: "Introduction",
        type: "legal",
        content: {
          heading: "Privacy Policy",
        },
      },

      {
        key: "information-collected",
        label: "Information We Collect",
        type: "legal",
        content: {},
      },

      {
        key: "information-use",
        label: "How We Use Your Information",
        type: "legal",
        content: {},
      },

      {
        key: "contact-forms",
        label: "Contact Forms & Inquiries",
        type: "legal",
        content: {},
      },

      {
        key: "analytics-cookies",
        label: "Analytics & Cookies",
        type: "legal",
        content: {},
      },

      {
        key: "third-parties",
        label: "Third-Party Services",
        type: "legal",
        content: {},
      },

      {
        key: "security",
        label: "Data Storage & Security",
        type: "legal",
        content: {},
      },

      {
        key: "retention",
        label: "Data Retention",
        type: "legal",
        content: {},
      },

      {
        key: "rights",
        label: "Your Rights",
        type: "legal",
        content: {},
      },

      {
        key: "external-links",
        label: "External Links",
        type: "legal",
        content: {},
      },

      {
        key: "changes",
        label: "Policy Changes",
        type: "legal",
        content: {},
      },

      {
        key: "privacy-contact",
        label: "Privacy Contact",
        type: "contact",
        content: {},
      },
    ],
  },

  {
    key: "terms",
    title: "Terms & Conditions",
    slug: "/terms",
    pageType: "Legal Page",
    showInNav: false,
    showInFooter: true,

    seo: {
      seoTitle:
        "Terms & Conditions | Nikos Arvanitidis Photography",

      metaDescription:
        "Read the Terms & Conditions governing use of the Nikos Arvanitidis Photography website and general information about photography services.",

      canonicalUrl:
        "https://nikosarvanitidis.com/terms",

      schemaType: "WebPage",
    },

    sections: [
      {
        key: "introduction",
        label: "Introduction",
        type: "legal",
        content: {
          heading: "Terms & Conditions",
        },
      },

      {
        key: "website-use",
        label: "Website Use",
        type: "legal",
        content: {},
      },

      {
        key: "services",
        label: "Photography Services",
        type: "legal",
        content: {},
      },

      {
        key: "availability",
        label: "Inquiries & Availability",
        type: "legal",
        content: {},
      },

      {
        key: "booking",
        label: "Booking & Confirmation",
        type: "legal",
        content: {},
      },

      {
        key: "payments",
        label: "Payments",
        type: "legal",
        content: {},
      },

      {
        key: "cancellation",
        label: "Cancellation & Rescheduling",
        type: "legal",
        content: {},
      },

      {
        key: "travel",
        label: "Travel & Destination Events",
        type: "legal",
        content: {},
      },

      {
        key: "delivery",
        label: "Delivery",
        type: "legal",
        content: {},
      },

      {
        key: "copyright",
        label: "Copyright",
        type: "legal",
        content: {},
      },

      {
        key: "client-usage",
        label: "Client Image Usage",
        type: "legal",
        content: {},
      },

      {
        key: "portfolio-usage",
        label: "Portfolio & Promotional Use",
        type: "legal",
        content: {},
      },

      {
        key: "third-party",
        label: "Third-Party Links",
        type: "legal",
        content: {},
      },

      {
        key: "availability-website",
        label: "Website Availability",
        type: "legal",
        content: {},
      },

      {
        key: "liability",
        label: "Limitation Of Liability",
        type: "legal",
        content: {},
      },

      {
        key: "privacy",
        label: "Privacy",
        type: "legal",
        content: {},
      },

      {
        key: "changes",
        label: "Changes To Terms",
        type: "legal",
        content: {},
      },

      {
        key: "governing-law",
        label: "Governing Law",
        type: "legal",
        content: {},
      },

      {
        key: "legal-contact",
        label: "Legal Contact",
        type: "contact",
        content: {},
      },

      {
        key: "related-pages",
        label: "Related Legal Pages",
        type: "links",
        content: {
          privacyPolicyUrl:
            "/privacy-policy",
        },
      },
    ],
  },
];

async function seedPages() {
  console.log("→ Seeding Pages...");

  for (let pageIndex = 0; pageIndex < pages.length; pageIndex++) {
    const item = pages[pageIndex];

    const page = await prisma.page.upsert({
      where: {
        key: item.key,
      },

      update: {
        title: item.title,
        slug: item.slug,
        pageType: item.pageType,
        showInNav: item.showInNav,
        showInFooter: item.showInFooter,
        sortOrder: pageIndex,
      },

      create: {
        key: item.key,
        title: item.title,
        slug: item.slug,
        pageType: item.pageType,
        status: ContentStatus.PUBLISHED,

        showInNav: item.showInNav,
        showInFooter: item.showInFooter,

        sortOrder: pageIndex,
      },
    });

    await prisma.pageSeo.upsert({
      where: {
        pageId: page.id,
      },

      update: {
        ...item.seo,
      },

      create: {
        pageId: page.id,
        ...item.seo,
      },
    });

    for (
      let sectionIndex = 0;
      sectionIndex < item.sections.length;
      sectionIndex++
    ) {
      const section = item.sections[sectionIndex];

      await prisma.pageSection.upsert({
        where: {
          pageId_key: {
            pageId: page.id,
            key: section.key,
          },
        },

        update: {
          label: section.label,
          sectionType: section.type,
          enabled: true,
          sortOrder: sectionIndex,
          content: section.content,
        },

        create: {
          pageId: page.id,

          key: section.key,
          label: section.label,
          sectionType: section.type,

          enabled: true,
          sortOrder: sectionIndex,

          content: section.content,
        },
      });
    }
  }

  console.log(`  ✓ ${pages.length} Pages ready`);
}
async function seedPortfolio() {
  console.log("→ Seeding Portfolio...");

  const categories = [
    {
      name: "Wedding",
      slug: "wedding",
      coverImageUrl: "/images/portfolio/wedding.jpg",
      coverAlt: "Wedding Photography",
    },
    {
      name: "Fashion",
      slug: "fashion",
      coverImageUrl: "/images/portfolio/fashion.jpg",
      coverAlt: "Fashion Photography",
    },
    {
      name: "Food Photography",
      slug: "food-photography",
      coverImageUrl: "/images/portfolio/food.jpg",
      coverAlt: "Food Photography",
    },
    {
      name: "Travel",
      slug: "travel",
      coverImageUrl: "/images/portfolio/travel.jpg",
      coverAlt: "Travel Photography",
    },
    {
      name: "Maternity & Newborn",
      slug: "maternity-newborn",
      coverImageUrl: "/images/portfolio/maternity.jpg",
      coverAlt: "Maternity and Newborn Photography",
    },
  ];

  for (let i = 0; i < categories.length; i++) {
    const item = categories[i];

    const category = await prisma.portfolioCategory.upsert({
      where: {
        slug: item.slug,
      },
      update: {
        name: item.name,
        coverImageUrl: item.coverImageUrl,
        coverAlt: item.coverAlt,
        sortOrder: i,
        status: ContentStatus.PUBLISHED,
      },
      create: {
        name: item.name,
        slug: item.slug,
        coverImageUrl: item.coverImageUrl,
        coverAlt: item.coverAlt,
        sortOrder: i,
        status: ContentStatus.PUBLISHED,
      },
    });

    await prisma.portfolioItem.upsert({
      where: {
        slug: item.slug,
      },
      update: {
        title: item.name,
        categoryId: category.id,
        coverImageUrl: item.coverImageUrl,
        coverAlt: item.coverAlt,
        sortOrder: i,
        status: ContentStatus.PUBLISHED,
      },
      create: {
        title: item.name,
        slug: item.slug,
        categoryId: category.id,

        shortDescription: `${item.name} photography by Nikos Arvanitidis.`,

        coverImageUrl: item.coverImageUrl,
        coverAlt: item.coverAlt,

        featured: i < 2,
        showOnHomepage: true,

        sortOrder: i,
        status: ContentStatus.PUBLISHED,

        seoTitle: `${item.name} Photography | Nikos Arvanitidis`,
        metaDescription: `Explore ${item.name.toLowerCase()} photography by Nikos Arvanitidis in Greece, Europe and selected international destinations.`,
        canonicalUrl: `https://nikosarvanitidis.com/portfolio/${item.slug}`,
        schemaType: "ImageGallery",
      },
    });
  }

  console.log("  ✓ Portfolio categories and items ready");
}

async function seedStories() {
  console.log("→ Seeding Stories...");

  const categories = [
    {
      name: "City Stories",
      slug: "city-stories",
    },
    {
      name: "Destination Stories",
      slug: "destination-stories",
    },
    {
      name: "Love Stories",
      slug: "love-stories",
    },
    {
      name: "Sunset Stories",
      slug: "sunset-stories",
    },
    {
      name: "Around The World",
      slug: "around-the-world",
    },
  ];

  const categoryMap = new Map<string, string>();

  for (let i = 0; i < categories.length; i++) {
    const item = categories[i];

    const category = await prisma.storyCategory.upsert({
      where: {
        slug: item.slug,
      },
      update: {
        name: item.name,
        sortOrder: i,
        status: ContentStatus.PUBLISHED,
      },
      create: {
        name: item.name,
        slug: item.slug,
        sortOrder: i,
        status: ContentStatus.PUBLISHED,
      },
    });

    categoryMap.set(item.slug, category.id);
  }

  const stories = [
    {
      title: "Konstantinos & Georgia",
      slug: "konstantinos-georgia",
      categorySlug: "city-stories",
      location: "Thessaloniki",
      image: "/images/stories/story-1.jpg",
      featured: true,
      showOnHomepage: true,
    },
    {
      title: "Stefanos & Konstantina",
      slug: "stefanos-konstantina",
      categorySlug: "destination-stories",
      location: "Sifnos",
      image: "/images/stories/story-2.jpg",
      featured: true,
      showOnHomepage: true,
    },
    {
      title: "Nikos & Iro",
      slug: "nikos-iro",
      categorySlug: "love-stories",
      location: "Greece",
      image: "/images/stories/story-3.jpg",
      featured: true,
      showOnHomepage: true,
    },
    {
      title: "Dimitris & Katerina",
      slug: "dimitris-katerina",
      categorySlug: "sunset-stories",
      location: "Greece",
      image: "/images/stories/story-4.jpg",
      featured: false,
      showOnHomepage: false,
    },
    {
      title: "Thanos & Eleni",
      slug: "thanos-eleni",
      categorySlug: "around-the-world",
      location: "Paris",
      image: "/images/stories/story-5.jpg",
      featured: false,
      showOnHomepage: false,
    },
  ];

  for (let i = 0; i < stories.length; i++) {
    const item = stories[i];

    await prisma.story.upsert({
      where: {
        slug: item.slug,
      },
      update: {
        title: item.title,
        categoryId: categoryMap.get(item.categorySlug),
        location: item.location,
        coverImageUrl: item.image,
        coverAlt: `${item.title} Wedding Story`,
        featured: item.featured,
        showOnHomepage: item.showOnHomepage,
        sortOrder: i,
        status: ContentStatus.PUBLISHED,
      },
      create: {
        title: item.title,
        slug: item.slug,

        categoryId: categoryMap.get(item.categorySlug),

        location: item.location,

        shortStory: `${item.title} — a photographic story captured by Nikos Arvanitidis.`,

        coverImageUrl: item.image,
        coverAlt: `${item.title} Wedding Story`,

        galleryLayout: "masonry",
        galleryColumns: 3,
        galleryGap: 16,

        featured: item.featured,
        showOnHomepage: item.showOnHomepage,

        sortOrder: i,
        status: ContentStatus.PUBLISHED,

        seoTitle: `${item.title} | Wedding Story by Nikos Arvanitidis`,

        metaDescription: `Discover the wedding story of ${item.title} in ${item.location}, photographed by Nikos Arvanitidis.`,

        canonicalUrl: `https://nikosarvanitidis.com/stories/${item.slug}`,

        schemaType: "ImageGallery",
      },
    });
  }

  console.log("  ✓ Story categories and stories ready");
}

async function seedFilms() {
  console.log("→ Seeding Films...");

  const categories = [
    {
      name: "Weddings",
      slug: "weddings",
    },
    {
      name: "Fashion",
      slug: "fashion",
    },
    {
      name: "Event",
      slug: "event",
    },
    {
      name: "Corporate",
      slug: "corporate",
    },
    {
      name: "Baptism",
      slug: "baptism",
    },
  ];

  const categoryMap = new Map<string, string>();

  for (let i = 0; i < categories.length; i++) {
    const item = categories[i];

    const category = await prisma.filmCategory.upsert({
      where: {
        slug: item.slug,
      },
      update: {
        name: item.name,
        sortOrder: i,
        status: ContentStatus.PUBLISHED,
      },
      create: {
        name: item.name,
        slug: item.slug,
        sortOrder: i,
        status: ContentStatus.PUBLISHED,
      },
    });

    categoryMap.set(item.slug, category.id);
  }

  const films = [
    {
      title: "Giorgos & Sissy",
      slug: "giorgos-sissy",
      subtitle: "A Dream Story In Spetses Island",
      categorySlug: "weddings",
      image: "/images/films/film-1.jpg",
      source: VideoSourceType.UPLOAD,
    },
    {
      title: "Thanasis & Ioanna",
      slug: "thanasis-ioanna",
      subtitle: "For A Love Bright And Sparkling",
      categorySlug: "weddings",
      image: "/images/films/film-2.jpg",
      source: VideoSourceType.VIMEO,
    },
    {
      title: "Johan & Sanje",
      slug: "johan-sanje",
      subtitle: "Dedicated To The Simplicity",
      categorySlug: "weddings",
      image: "/images/films/film-3.jpg",
      source: VideoSourceType.YOUTUBE,
    },
    {
      title: "Tirno & Torsten",
      slug: "tirno-torsten",
      subtitle: "For An Unconditional Love",
      categorySlug: "weddings",
      image: "/images/films/film-4.jpg",
      source: VideoSourceType.UPLOAD,
    },
  ];

  for (let i = 0; i < films.length; i++) {
    const item = films[i];

    await prisma.film.upsert({
      where: {
        slug: item.slug,
      },
      update: {
        title: item.title,
        subtitle: item.subtitle,
        categoryId: categoryMap.get(item.categorySlug),
        coverImageUrl: item.image,
        videoSource: item.source,
        sortOrder: i,
        status: ContentStatus.PUBLISHED,
      },
      create: {
        title: item.title,
        slug: item.slug,
        subtitle: item.subtitle,

        categoryId: categoryMap.get(item.categorySlug),

        description: `${item.title} — ${item.subtitle}`,

        coverImageUrl: item.image,
        coverAlt: `${item.title} Wedding Film`,

        videoSource: item.source,

        autoplay: false,
        muted: true,
        loop: false,
        showControls: true,
        allowFullscreen: true,
        preload: "metadata",

        featured: i < 2,
        showOnHomepage: i < 3,

        sortOrder: i,
        status: ContentStatus.PUBLISHED,

        seoTitle: `${item.title} | Wedding Film by Nikos Arvanitidis`,

        metaDescription: `${item.subtitle}. A wedding film by Nikos Arvanitidis.`,

        canonicalUrl: `https://nikosarvanitidis.com/films/${item.slug}`,

        schemaType: "VideoObject",
      },
    });
  }

  console.log("  ✓ Film categories and films ready");
}

async function seedBlog() {
  console.log("→ Seeding Blog...");

  const categories = [
    {
      name: "Destination Weddings",
      slug: "destination-weddings",
    },
    {
      name: "Wedding Guide",
      slug: "wedding-guide",
    },
    {
      name: "Photography",
      slug: "photography",
    },
  ];

  const categoryMap = new Map<string, string>();

  for (let i = 0; i < categories.length; i++) {
    const item = categories[i];

    const category = await prisma.blogCategory.upsert({
      where: {
        slug: item.slug,
      },
      update: {
        name: item.name,
        sortOrder: i,
        status: ContentStatus.PUBLISHED,
      },
      create: {
        name: item.name,
        slug: item.slug,
        sortOrder: i,
        status: ContentStatus.PUBLISHED,
      },
    });

    categoryMap.set(item.slug, category.id);
  }

  const tags = [
    {
      name: "Santorini",
      slug: "santorini",
    },
    {
      name: "Wedding Greece",
      slug: "wedding-greece",
    },
    {
      name: "Destination Wedding",
      slug: "destination-wedding",
    },
    {
      name: "Wedding Photography",
      slug: "wedding-photography",
    },
    {
      name: "Golden Hour",
      slug: "golden-hour",
    },
  ];

  const tagMap = new Map<string, string>();

  for (const item of tags) {
    const tag = await prisma.blogTag.upsert({
      where: {
        slug: item.slug,
      },
      update: {
        name: item.name,
      },
      create: {
        name: item.name,
        slug: item.slug,
      },
    });

    tagMap.set(item.slug, tag.id);
  }

  const posts = [
    {
      title: "The Best Wedding Locations in Santorini",
      slug: "best-wedding-locations-santorini",
      categorySlug: "destination-weddings",
      image: "/images/blog/blog-1.jpg",
      tags: [
        "santorini",
        "wedding-greece",
        "destination-wedding",
      ],
      featured: true,
      focusKeyword: "Wedding Locations Santorini",
    },
    {
      title: "How To Plan A Timeless Wedding In Greece",
      slug: "plan-timeless-wedding-greece",
      categorySlug: "wedding-guide",
      image: "/images/blog/blog-2.jpg",
      tags: [
        "wedding-greece",
        "destination-wedding",
        "wedding-photography",
      ],
      featured: false,
      focusKeyword: "Wedding In Greece",
    },
    {
      title: "Why Golden Hour Makes Wedding Photos Magical",
      slug: "golden-hour-wedding-photos",
      categorySlug: "photography",
      image: "/images/blog/blog-3.jpg",
      tags: [
        "wedding-photography",
        "golden-hour",
      ],
      featured: false,
      focusKeyword: "Golden Hour Wedding Photos",
    },
  ];

  for (let i = 0; i < posts.length; i++) {
    const item = posts[i];

    const tagIds = item.tags
      .map((slug) => tagMap.get(slug))
      .filter((id): id is string => Boolean(id));

    await prisma.blogPost.upsert({
      where: {
        slug: item.slug,
      },
      update: {
        title: item.title,
        categoryId: categoryMap.get(item.categorySlug),

        coverImageUrl: item.image,
        coverAlt: item.title,

        featured: item.featured,
        sortOrder: i,

        status: ContentStatus.PUBLISHED,

        tags: {
          set: tagIds.map((id) => ({
            id,
          })),
        },
      },
      create: {
        title: item.title,
        slug: item.slug,

        excerpt: `${item.title} — insights and inspiration from Nikos Arvanitidis Photography.`,

        authorName: "Nikos Arvanitidis",

        categoryId: categoryMap.get(item.categorySlug),

        tags: {
          connect: tagIds.map((id) => ({
            id,
          })),
        },

        coverImageUrl: item.image,
        coverAlt: item.title,

        featured: item.featured,
        showOnHomepage: true,

        status: ContentStatus.PUBLISHED,
        publishedAt: new Date(),

        sortOrder: i,

        seoTitle: `${item.title} | Nikos Arvanitidis`,
        metaDescription: `${item.title}. Wedding photography inspiration and advice from Nikos Arvanitidis Photography.`,
        focusKeyword: item.focusKeyword,

        canonicalUrl: `https://nikosarvanitidis.com/blog/${item.slug}`,

        schemaType: "BlogPosting",
      },
    });
  }

  console.log("  ✓ Blog categories, tags and posts ready");
}

async function seedFaqs() {
  console.log("→ Seeding FAQs...");

  const categories = [
    {
      name: "General",
      slug: "general",
    },
    {
      name: "Travel",
      slug: "travel",
    },
    {
      name: "Booking",
      slug: "booking",
    },
    {
      name: "Services",
      slug: "services",
    },
    {
      name: "Delivery",
      slug: "delivery",
    },
  ];

  const categoryMap = new Map<string, string>();

  for (let i = 0; i < categories.length; i++) {
    const item = categories[i];

    const category = await prisma.faqCategory.upsert({
      where: {
        slug: item.slug,
      },
      update: {
        name: item.name,
        sortOrder: i,
        status: ContentStatus.PUBLISHED,
      },
      create: {
        name: item.name,
        slug: item.slug,
        sortOrder: i,
        status: ContentStatus.PUBLISHED,
      },
    });

    categoryMap.set(item.slug, category.id);
  }

  const faqs = [
    {
      question: "Where are you based?",
      answer:
        "Nikos Arvanitidis Photography is based in Thessaloniki, Greece, and is available for assignments across Greece and internationally.",
      categorySlug: "general",
    },
    {
      question:
        "Do you travel for destination weddings?",
      answer:
        "Yes. Destination weddings and celebrations across Greece, Europe and selected international destinations are welcome.",
      categorySlug: "travel",
    },
    {
      question:
        "How far in advance should we book?",
      answer:
        "Popular wedding dates can be reserved well in advance, so it is recommended to get in touch as soon as your date and location are confirmed.",
      categorySlug: "booking",
    },
    {
      question:
        "Do you also provide wedding films?",
      answer:
        "Yes. Wedding film coverage is available and can be discussed together with your photography requirements.",
      categorySlug: "services",
    },
    {
      question:
        "How do we receive our photos?",
      answer:
        "Final photographs are delivered through a professionally prepared digital gallery. Delivery details and timing depend on the selected collection.",
      categorySlug: "delivery",
    },
  ];

  for (let i = 0; i < faqs.length; i++) {
    const item = faqs[i];

    const existing = await prisma.faq.findFirst({
      where: {
        question: item.question,
      },
    });

    if (existing) {
      await prisma.faq.update({
        where: {
          id: existing.id,
        },
        data: {
          answer: item.answer,
          categoryId: categoryMap.get(
            item.categorySlug
          ),
          sortOrder: i,
          status: ContentStatus.PUBLISHED,
        },
      });
    } else {
      await prisma.faq.create({
        data: {
          question: item.question,
          answer: item.answer,

          categoryId: categoryMap.get(
            item.categorySlug
          ),

          sortOrder: i,
          status: ContentStatus.PUBLISHED,
        },
      });
    }
  }

  console.log("  ✓ FAQ categories and questions ready");
}

async function seedTestimonials() {
  console.log("→ Seeding Testimonials...");

  const testimonials = [
    {
      clientName: "Konstantinos & Georgia",
      location: "Thessaloniki",
      testimonial:
        "A beautiful experience from beginning to end. Our photographs captured the emotion and atmosphere of our day in a way that feels completely timeless.",
      imageUrl: "/images/stories/story-1.jpg",
      featured: true,
    },
    {
      clientName: "Stefanos & Konstantina",
      location: "Sifnos",
      testimonial:
        "Every image brings us back to the feeling of our wedding day. Natural, elegant and full of genuine moments.",
      imageUrl: "/images/stories/story-2.jpg",
      featured: true,
    },
    {
      clientName: "Nikos & Iro",
      location: "Greece",
      testimonial:
        "We wanted photographs that felt authentic rather than staged, and the final story was exactly what we hoped for.",
      imageUrl: "/images/stories/story-3.jpg",
      featured: false,
    },
  ];

  for (
    let i = 0;
    i < testimonials.length;
    i++
  ) {
    const item = testimonials[i];

    const existing =
      await prisma.testimonial.findFirst({
        where: {
          clientName: item.clientName,
          location: item.location,
        },
      });

    if (existing) {
      await prisma.testimonial.update({
        where: {
          id: existing.id,
        },
        data: {
          testimonial: item.testimonial,
          imageUrl: item.imageUrl,
          imageAlt: item.clientName,
          featured: item.featured,
          sortOrder: i,
          status: ContentStatus.PUBLISHED,
        },
      });
    } else {
      await prisma.testimonial.create({
        data: {
          clientName: item.clientName,
          location: item.location,

          testimonial: item.testimonial,

          imageUrl: item.imageUrl,
          imageAlt: item.clientName,

          featured: item.featured,

          sortOrder: i,
          status: ContentStatus.PUBLISHED,
        },
      });
    }
  }

  console.log("  ✓ Testimonials ready");
}

async function seedAwards() {
  console.log("→ Seeding Awards...");

  const awards = [
    {
      name: "Award 1",
      logoUrl: "/images/awards/award-1.png",
    },
    {
      name: "Award 2",
      logoUrl: "/images/awards/award-2.png",
    },
    {
      name: "Award 3",
      logoUrl: "/images/awards/award-3.png",
    },
    {
      name: "Award 4",
      logoUrl: "/images/awards/award-4.png",
    },
    {
      name: "Award 5",
      logoUrl: "/images/awards/award-5.png",
    },
    {
      name: "Award 6",
      logoUrl: "/images/awards/award-6.png",
    },
  ];

  for (let i = 0; i < awards.length; i++) {
    const item = awards[i];

    const existing = await prisma.award.findFirst({
      where: {
        name: item.name,
      },
    });

    if (existing) {
      await prisma.award.update({
        where: {
          id: existing.id,
        },
        data: {
          logoUrl: item.logoUrl,
          logoAlt: item.name,
          featured: true,
          sortOrder: i,
          status: ContentStatus.PUBLISHED,
        },
      });
    } else {
      await prisma.award.create({
        data: {
          name: item.name,

          logoUrl: item.logoUrl,
          logoAlt: item.name,

          featured: true,

          sortOrder: i,
          status: ContentStatus.PUBLISHED,
        },
      });
    }
  }

  console.log("  ✓ Awards ready");
}
async function main() {
  console.log("");
  console.log("======================================");
  console.log(" Nikos Photography CMS Seeder");
  console.log("======================================");
  console.log("");

  // Core
  await seedAdmin();
  await seedSiteSettings();
  await seedGlobalSeo();
  await seedStorageSettings();
  await seedPages();

  // Website content
  await seedPortfolio();
  await seedStories();
  await seedFilms();
  await seedBlog();
  await seedFaqs();
  await seedTestimonials();
  await seedAwards();

  console.log("");
  console.log("======================================");
  console.log(" Full seed completed successfully");
  console.log("======================================");
  console.log("");
}

main()
  .catch((error) => {
    console.error("");
    console.error("SEED FAILED");
    console.error(error);

    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
