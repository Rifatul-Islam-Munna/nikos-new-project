export type PortfolioItem = {
  id: number;
  title: string;
  slug: string;
  category: string;
  coverImage: string;
  featured: boolean;
};

export const portfolioItems: PortfolioItem[] = [
  {
    id: 1,
    title: "Wedding Moments",
    slug: "wedding-moments",
    category: "Wedding",
    coverImage: "/images/home/portfolio-1.jpg",
    featured: true,
  },
  {
    id: 2,
    title: "Santorini Love",
    slug: "santorini-love",
    category: "Destination Wedding",
    coverImage: "/images/home/portfolio-2.jpg",
    featured: true,
  },
  {
    id: 3,
    title: "Timeless Romance",
    slug: "timeless-romance",
    category: "Wedding",
    coverImage: "/images/home/portfolio-3.jpg",
    featured: true,
  },
  {
    id: 4,
    title: "Athens Story",
    slug: "athens-story",
    category: "Wedding",
    coverImage: "/images/home/portfolio-4.jpg",
    featured: true,
  },
  {
    id: 5,
    title: "Editorial Wedding",
    slug: "editorial-wedding",
    category: "Editorial",
    coverImage: "/images/home/portfolio-5.jpg",
    featured: true,
  },
  {
    id: 6,
    title: "Greek Island Wedding",
    slug: "greek-island-wedding",
    category: "Destination Wedding",
    coverImage: "/images/home/portfolio-6.jpg",
    featured: true,
  },
];