import { portfolioItems } from "@/data/portfolio";

// Original homepage content, shared by the public sections and their admin editors.
export const defaultWeddingFilmsContent = {
  eyebrow: "Stories That Move.",
  headingLine1: "Wedding",
  headingLine2: "Films",
  buttonText: "Watch Films",
  buttonUrl: "/films",
  items: [
    {
      image: "/images/home/film-1.jpg",
      title: "Giorgos & Sissy",
      location: "Spetses Island",
      slug: "giorgos-sissy",
      imageAlt: "Giorgos & Sissy",
      link: "/films",
      enabled: true
    },
    {
      image: "/images/home/film-2.jpg",
      title: "Thanasis & Ioanna",
      location: "Sifnos Island",
      slug: "thanasis-ioanna",
      imageAlt: "Thanasis & Ioanna",
      link: "/films",
      enabled: true
    },
    {
      image: "/images/home/film-3.jpg",
      title: "Johan & Sanje",
      location: "Athens Riviera",
      slug: "johan-sanje",
      imageAlt: "Johan & Sanje",
      link: "/films",
      enabled: true
    },
    {
      image: "/images/home/film-1.jpg",
      title: "Giorgos & Sissy",
      location: "Spetses Island",
      slug: "giorgos-sissy-copy",
      imageAlt: "Giorgos & Sissy",
      link: "/films",
      enabled: true
    },
    {
      image: "/images/home/film-2.jpg",
      title: "Thanasis & Ioanna",
      location: "Sifnos Island",
      slug: "thanasis-ioanna-copy",
      imageAlt: "Thanasis & Ioanna",
      link: "/films",
      enabled: true
    },
    {
      image: "/images/home/film-3.jpg",
      title: "Johan & Sanje",
      location: "Athens Riviera",
      slug: "johan-sanje-copy",
      imageAlt: "Johan & Sanje",
      link: "/films",
      enabled: true
    }
  ]
};

export const defaultGreeceDestinationsContent = {
  eyebrow: "Destination Weddings",
  heading: "Greece",
  description: "Timeless destination weddings across the most beautiful places in Greece and beyond.",
  buttonText: "Explore Destinations",
  buttonUrl: "/stories",
  image: "/images/home/greece.jpg",
  imageAlt: "Destination weddings in Greece",
  items: [
    {
      title: "Athens",
      enabled: true
    },
    {
      title: "Santorini",
      enabled: true
    },
    {
      title: "Mykonos",
      enabled: true
    },
    {
      title: "Sifnos",
      enabled: true
    },
    {
      title: "Spetses",
      enabled: true
    },
    {
      title: "Crete",
      enabled: true
    },
    {
      title: "Thessaloniki",
      enabled: true
    },
    {
      title: "Paros",
      enabled: true
    }
  ]
};

export const defaultPortfolioPreviewContent = {
  eyebrow: "A Collection Of",
  heading: "Real Moments",
  buttonText: "View Portfolio",
  buttonUrl: "/portfolio",
  items: portfolioItems
    .filter(item => item.featured)
    .slice(0, 6)
    .map(item => ({
      title: item.title,
      slug: item.slug,
      coverImage: item.coverImage,
      imageAlt: item.title,
      link: `/portfolio/${item.slug}`,
      enabled: true,
    }))
};

export const defaultTestimonialsContent = {
  eyebrow: "Testimonials",
  heading: "Kind Words",
  items: [
    {
      quote: "Nikos's work is amazing. He captured our day in a way that takes us back to every moment. We couldn't be happier.",
      name: "Magda & Andreas",
      location: "Santorini, Greece",
      enabled: true
    },
    {
      quote: "Every image feels natural, emotional and timeless. Nikos made us feel completely comfortable throughout the entire day.",
      name: "Elena & George",
      location: "Athens, Greece",
      enabled: true
    },
    {
      quote: "Looking through our wedding photos feels like reliving the day all over again. Every detail and emotion was beautifully captured.",
      name: "Sofia & Daniel",
      location: "Mykonos, Greece",
      enabled: true
    },
    {
      quote: "From the first conversation to the final gallery, everything felt effortless, personal and incredibly thoughtful.",
      name: "Ioanna & Thanasis",
      location: "Sifnos, Greece",
      enabled: true
    },
    {
      quote: "The photographs are elegant, honest and full of emotion. We will treasure them for the rest of our lives.",
      name: "Georgia & Konstantinos",
      location: "Thessaloniki, Greece",
      enabled: true
    }
  ]
};

export const defaultAwardsContent = {
  heading: "Awards & Recognition",
  items: [
    {
      image: "/images/awards/award-1.png",
      imageAlt: "Award 1",
      enabled: true
    },
    {
      image: "/images/awards/award-2.png",
      imageAlt: "Award 2",
      enabled: true
    },
    {
      image: "/images/awards/award-3.png",
      imageAlt: "Award 3",
      enabled: true
    },
    {
      image: "/images/awards/award-4.png",
      imageAlt: "Award 4",
      enabled: true
    },
    {
      image: "/images/awards/award-5.png",
      imageAlt: "Award 5",
      enabled: true
    },
    {
      image: "/images/awards/award-6.png",
      imageAlt: "Award 6",
      enabled: true
    }
  ]
};

export const defaultLetsTalkContent = {
  eyebrow: "If you like what you see, don't hesitate,",
  heading: "let's talk.",
  buttonText: "Let's Connect",
  buttonUrl: "/contact",
  image: "/images/home/cta.jpg",
  imageAlt: "Wedding couple in Greece"
};

