export type JournalPost = {
  id: number;
  title: string;
  slug: string;
  category: string;
  excerpt: string;
  coverImage: string;
  date: string;
  featured?: boolean;
};

export const journalPosts: JournalPost[] = [
  {
    id: 1,
    title: "The Best Wedding Locations in Santorini",
    slug: "best-wedding-locations-santorini",
    category: "Destination Weddings",
    excerpt:
      "A curated guide to some of the most beautiful places to celebrate your wedding in Santorini.",
    coverImage: "/images/blog/blog-1.jpg",
    date: "October 08, 2026",
    featured: true,
  },
  {
    id: 2,
    title: "How To Plan A Timeless Wedding In Greece",
    slug: "plan-timeless-wedding-greece",
    category: "Wedding Guide",
    excerpt:
      "Simple ideas for creating a celebration that feels personal, elegant and timeless.",
    coverImage: "/images/blog/blog-2.jpg",
    date: "September 24, 2026",
  },
  {
    id: 3,
    title: "Why Golden Hour Makes Wedding Photos Magical",
    slug: "golden-hour-wedding-photography",
    category: "Photography",
    excerpt:
      "Understanding light, timing and why golden hour can completely transform your wedding photographs.",
    coverImage: "/images/blog/blog-3.jpg",
    date: "September 12, 2026",
  },
];