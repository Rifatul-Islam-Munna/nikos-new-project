import { siteInfo } from "@/data/site";

export const defaultAboutHeroContent = {
  eyebrow: "About Nikos",
  heading: "Our Story.",
  image: "/images/about/about-main-landscape.png",
  imageAlt: "Nikos Arvanitidis",
  signature: "Nikos",
  signatureName: "Nikos Arvanitidis",
};

export const defaultAboutBiographyContent = {
  headingLine1: "A Photography & Creative Studio",
  headingLine2: "based in Thessaloniki — Greece",
  paragraph1: "Nikos started taking pictures at a very early age, framing his own perspective of the world around him. He has worked for years as a photojournalist and in 1996 he opened his own studio in Thessaloniki, Greece, taking on photoshooting projects all over the world.",
  paragraph2: "His natural talent to make people open up and his artistic eye for detail are the key ingredients Nikos uses to capture moments in a unique way, telling a story and keeping memories alive.",
  paragraph3: "His work has been published and awarded in numerous international prizes and photography competitions around the world.",
  paragraph4: "He is a member of leading photography associations and professional communities in Greece and internationally.",
};

export const defaultAboutAwardsContent = {
  heading: "Awards",
  firstImage: "/images/awards/award-1.png",
  firstImageAlt: "Photography award",
  secondImage: "/images/awards/award-2.png",
  secondImageAlt: "Photography award",
  buttonText: "View All Awards",
  buttonUrl: "/awards",
};

export const defaultAboutSocialContent = {
  heading: "Follow Us",
  images: [
    { image: "/images/about/follow-1.jpg", imageAlt: "Nikos Arvanitidis Instagram", link: siteInfo.instagram, enabled: true },
    { image: "/images/about/follow-2.jpg", imageAlt: "Nikos Arvanitidis photography", link: siteInfo.instagram, enabled: true },
    { image: "/images/about/follow-3.jpg", imageAlt: "Nikos Arvanitidis photography", link: siteInfo.instagram, enabled: true },
  ],
  instagramLabel: "Instagram",
  instagramUrl: siteInfo.instagram,
  facebookLabel: "Facebook",
  facebookUrl: siteInfo.facebook,
  emailLabel: "Email",
  emailUrl: siteInfo.emailHref,
};

// About keeps its own CTA content; the shared public component remains unchanged.
export const defaultAboutCtaContent = {
  eyebrow: "If you like what you see, don't hesitate,",
  heading: "let's talk.",
  image: "/images/home/cta.jpg",
  imageAlt: "Wedding couple in Greece",
  buttonText: "Let's Connect",
  buttonUrl: "/contact",
};

export const defaultAboutSeoContent = {
  seoTitle: "",
  metaDescription: "",
  focusKeyword: "",
  secondaryKeywords: "",
  canonicalUrl: "",
  ogTitle: "",
  ogDescription: "",
  ogImageUrl: "",
  ogImageAlt: "Nikos Arvanitidis",
  twitterTitle: "",
  twitterDescription: "",
  twitterImageUrl: "",
  twitterImageAlt: "Nikos Arvanitidis",
  twitterCard: "summary_large_image",
  allowIndex: true,
  allowFollow: true,
  allowImageIndex: true,
  allowVideoPreview: true,
  allowLargePreview: true,
  schemaType: "AboutPage",
  customSchemaJson: "",
};

export function resolveAboutContent<T extends object>(defaults: T, content?: Record<string, unknown>): T {
  return Object.fromEntries(Object.entries(defaults).map(([key, fallback]) => {
    const value = content?.[key];
    return [key, value != null && typeof value === typeof fallback && !Array.isArray(value) ? value : fallback];
  })) as T;
}

export function resolveAboutSocialContent(content?: Record<string, unknown>) {
  const data = resolveAboutContent(defaultAboutSocialContent, content);
  if (Array.isArray(content?.images)) {
    data.images = content.images.map((item, index) => {
      const fallback = defaultAboutSocialContent.images[index] ?? defaultAboutSocialContent.images[0];
      // Keep the existing string-array PageSection content compatible.
      return typeof item === "string" ? { ...fallback, image: item } : resolveAboutContent(fallback, item as Record<string, unknown>);
    });
  }
  return data;
}
