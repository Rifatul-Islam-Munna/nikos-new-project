import type { Metadata } from "next";
export const staticSeoMetadata: Metadata = {
  metadataBase: new URL("https://nikosarvanitidis.com"),

  title: {
    default:
      "Wedding Photographer Greece & Europe | Nikos Arvanitidis",
    template: "%s | Nikos Arvanitidis",
  },

  description:
    "Award-winning wedding photographer based in Greece, available across Europe and worldwide for luxury destination weddings, editorial photography and timeless wedding stories.",

  keywords: [
    "wedding photographer",
    "wedding photographer Greece",
    "wedding photographer Europe",
    "destination wedding photographer",
    "destination wedding photographer Greece",
    "destination wedding photographer Europe",
    "luxury wedding photographer",
    "luxury wedding photographer Greece",
    "international wedding photographer",
    "European wedding photographer",
    "editorial wedding photographer",
    "fine art wedding photographer",
    "wedding photography Greece",
    "destination wedding photography Europe",
    "Santorini wedding photographer",
    "Mykonos wedding photographer",
    "Athens wedding photographer",
    "Thessaloniki wedding photographer",
    "Sifnos wedding photographer",
    "Crete wedding photographer",
    "Italy wedding photographer",
    "France wedding photographer",
    "Spain wedding photographer",
    "Portugal wedding photographer",
    "Switzerland wedding photographer",
    "UK wedding photographer",
    "Dubai wedding photographer",
    "destination wedding photographer USA",
    "Nikos Arvanitidis",
    "Nikos Arvanitidis Photography",
  ],

  authors: [
    {
      name: "Nikos Arvanitidis",
      url: "https://nikosarvanitidis.com",
    },
  ],

  creator: "Nikos Arvanitidis Photography",
  publisher: "Nikos Arvanitidis Photography",

  applicationName: "Nikos Arvanitidis Photography",

  category: "Photography",

  alternates: {
    canonical: "https://nikosarvanitidis.com",
  },

  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://nikosarvanitidis.com",
    siteName: "Nikos Arvanitidis Photography",

    title:
      "Wedding Photographer Greece & Europe | Nikos Arvanitidis",

    description:
      "Award-winning destination wedding photographer in Greece and Europe, creating timeless, editorial and emotionally honest wedding photography worldwide.",

    images: [
      {
        url: "/images/home/hero.jpg",
        width: 1200,
        height: 630,
        alt: "Wedding photographer Greece and Europe - Nikos Arvanitidis",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",

    title:
      "Wedding Photographer Greece & Europe | Nikos Arvanitidis",

    description:
      "Award-winning wedding and destination photographer based in Greece, available across Europe and worldwide.",

    images: ["/images/home/hero.jpg"],
  },

  robots: {
    index: true,
    follow: true,

    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
};

