export type PortfolioCategory = {
  id: number;
  number: string;
  title: string;
  slug: string;
  description: string;
  image: string;
  size: "half" | "full";
};

export const portfolioCategories: PortfolioCategory[] = [
  {
    id: 1,
    number: "01",
    title: "Wedding",
    slug: "wedding",
    description: "Timeless stories\nof love and emotions.",
    image: "/images/portfolio/wedding.jpg",
    size: "half",
  },
  {
    id: 2,
    number: "02",
    title: "Fashion",
    slug: "fashion",
    description: "Editorial. Elegant.\nAlways authentic.",
    image: "/images/portfolio/fashion.jpg",
    size: "half",
  },
  {
    id: 3,
    number: "03",
    title: "Food Photography",
    slug: "food-photography",
    description: "Taste. Art.\nPerfection.",
    image: "/images/portfolio/food.jpg",
    size: "half",
  },
  {
    id: 4,
    number: "04",
    title: "Travel",
    slug: "travel",
    description: "Discover the beauty\nof the world.",
    image: "/images/portfolio/travel.jpg",
    size: "half",
  },
  {
    id: 5,
    number: "05",
    title: "Maternity & Newborn",
    slug: "maternity-newborn",
    description: "The beginning\nof a beautiful story.",
    image: "/images/portfolio/maternity.jpg",
    size: "full",
  },
];