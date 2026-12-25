import { pageMetadata } from "@/lib/global-seo";
import type { Metadata, ResolvingMetadata } from "next";
import { notFound } from "next/navigation";
import HomeHero, {
  type HomeHeroSlide,
} from "@/components/home/HomeHero";

import LoveStorySection, {
  type LoveStoryContent,
} from "@/components/home/LoveStorySection";

import QuoteBanner, {
  type QuoteBannerContent,
} from "@/components/home/QuoteBanner";

import AboutPreview, {
  type AboutPreviewContent,
} from "@/components/home/AboutPreview";

import WeddingFilms, { type WeddingFilmsContent } from "@/components/home/WeddingFilms";
import GreeceDestinations, { type GreeceDestinationsContent } from "@/components/home/GreeceDestinations";
import PortfolioPreview, { type PortfolioPreviewContent } from "@/components/home/PortfolioPreview";
import Testimonials, { type TestimonialsContent } from "@/components/home/Testimonials";
import AwardsStrip, { type AwardsContent } from "@/components/home/AwardsStrip";
import LetsTalkCTA, { type LetsTalkContent } from "@/components/shared/LetsTalkCTA";

import { getHomePageData } from "@/lib/home-data";

type HeroContent = {
  slides?: HomeHeroSlide[];

  autoplay?: boolean;
  autoplayDelay?: number;

  showArrows?: boolean;
  showDots?: boolean;

  scrollText?: string;
};

export default async function Home() {
  const homeData = await getHomePageData();
  if (homeData && homeData.page.status !== "PUBLISHED") notFound();

  const hero = (homeData?.sections?.hero ?? {}) as HeroContent;

  const loveStory = (homeData?.sections?.["love-story"] ??
    {}) as LoveStoryContent;

  const quote = (homeData?.sections?.quote ??
  {}) as QuoteBannerContent;
  
  const aboutPreview =
  (homeData?.sections?.["about-preview"] ??
    {}) as AboutPreviewContent;

  return (
    <main>
      <HomeHero
        slides={hero.slides}
        autoplay={hero.autoplay}
        autoplayDelay={hero.autoplayDelay}
        showArrows={hero.showArrows}
        showDots={hero.showDots}
        scrollText={hero.scrollText}
      />

      <LoveStorySection content={loveStory} />

      <QuoteBanner content={quote} />

      <AboutPreview content={aboutPreview} />

      <WeddingFilms content={(homeData?.sections?.["wedding-films"] ?? {}) as WeddingFilmsContent} />

      <GreeceDestinations content={(homeData?.sections?.["greece-destinations"] ?? {}) as GreeceDestinationsContent} />

      <PortfolioPreview content={(homeData?.sections?.["portfolio-preview"] ?? {}) as PortfolioPreviewContent} />

      <Testimonials content={(homeData?.sections?.["testimonials"] ?? {}) as TestimonialsContent} />

      <AwardsStrip content={(homeData?.sections?.["awards"] ?? {}) as AwardsContent} />

      <LetsTalkCTA content={(homeData?.sections?.["lets-talk"] ?? {}) as LetsTalkContent} />
    </main>
  );
}
export async function generateMetadata(_: unknown, parent: ResolvingMetadata): Promise<Metadata> {
  return pageMetadata("home", "/", parent);
}
