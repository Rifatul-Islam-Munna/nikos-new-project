export type StoryItem = {
  id: number;
  title: string;
  slug: string;
  category: string;
  coverImage: string;
  featured?: boolean;
  size?: "normal" | "wide";
};

export const stories: StoryItem[] = [
  {
    id: 1,
    title: "Urban wedding in Thessaloniki, Konstantinos & Georgia",
    slug: "konstantinos-georgia-thessaloniki",
    category: "City Stories",
    coverImage: "/images/stories/story-1.jpg",
  },
  {
    id: 2,
    title: "A destination wedding in Sifnos Island, Stefanos & Konstantina",
    slug: "stefanos-konstantina-sifnos",
    category: "Destination Stories",
    coverImage: "/images/stories/story-2.jpg",
  },
  {
    id: 3,
    title: "Nikos & Iro",
    slug: "nikos-iro",
    category: "Love Stories",
    coverImage: "/images/stories/story-3.jpg",
  },
  {
    id: 4,
    title: "Dimitris & Katerina",
    slug: "dimitris-katerina",
    category: "Sunset Stories",
    coverImage: "/images/stories/story-4.jpg",
    size: "wide",
  },
  {
    id: 5,
    title: "Thanos & Eleni",
    slug: "thanos-eleni-paris",
    category: "Around The World",
    coverImage: "/images/stories/story-5.jpg",
    size: "wide",
  },
];