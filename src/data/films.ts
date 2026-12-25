export type FilmCategory =
  | "Weddings"
  | "Fashion"
  | "Event"
  | "Corporate"
  | "Baptism";

export type FilmItem = {
  id: number;
  title: string;
  slug: string;
  subtitle: string;
  category: FilmCategory;
  coverImage: string;
  videoUrl?: string;
};

export const films: FilmItem[] = [
  {
    id: 1,
    title: "Giorgos & Sissy",
    slug: "giorgos-sissy",
    subtitle: "A Dream Story In Spetses Island",
    category: "Weddings",
    coverImage: "/images/films/film-1.jpg",
  },
  {
    id: 2,
    title: "Thanasis & Ioanna",
    slug: "thanasis-ioanna",
    subtitle: "For A Love Bright And Sparkling",
    category: "Weddings",
    coverImage: "/images/films/film-2.jpg",
  },
  {
    id: 3,
    title: "Johan & Sanje",
    slug: "johan-sanje",
    subtitle: "Dedicated To The Simplicity",
    category: "Weddings",
    coverImage: "/images/films/film-3.jpg",
  },
  {
    id: 4,
    title: "Tirno & Torsten",
    slug: "tirno-torsten",
    subtitle: "For An Unconditional Love",
    category: "Weddings",
    coverImage: "/images/films/film-4.jpg",
  },
];

export const filmCategories = [
  "Weddings",
  "Fashion",
  "Event",
  "Corporate",
  "Baptism",
] as const;