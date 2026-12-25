import HomeWeddingFilmsEditor from "@/components/admin/pages/HomeWeddingFilmsEditor";
import HomeGreeceDestinationsEditor from "@/components/admin/pages/HomeGreeceDestinationsEditor";
import HomePortfolioPreviewEditor from "@/components/admin/pages/HomePortfolioPreviewEditor";
import HomeTestimonialsEditor from "@/components/admin/pages/HomeTestimonialsEditor";
import HomeAwardsEditor from "@/components/admin/pages/HomeAwardsEditor";
import HomeLetsTalkEditor from "@/components/admin/pages/HomeLetsTalkEditor";
import { defaultWeddingFilmsContent, defaultGreeceDestinationsContent, defaultPortfolioPreviewContent, defaultTestimonialsContent, defaultAwardsContent, defaultLetsTalkContent } from "@/lib/home-section-defaults";
import Link from "next/link";

import HomeHeroSliderEditor from "@/components/admin/pages/HomeHeroSliderEditor";
import HomeLoveStoryEditor from "@/components/admin/pages/HomeLoveStoryEditor";
import HomeQuoteEditor from "@/components/admin/pages/HomeQuoteEditor";
import HomeAboutPreviewEditor from "@/components/admin/pages/HomeAboutPreviewEditor";
import { getHomePageData } from "@/lib/home-data";
import { getGlobalSeo } from "@/lib/global-seo";

import type {
  AdminHeroContent,
  AdminLoveStoryContent,
  AdminQuoteContent,
  AdminAboutPreviewContent,
} from "./actions";

import HomePageSettingsEditor from "./HomePageSettingsEditor";

export default async function AdminHomePageEditor() {
  const homeData = await getHomePageData();
  const globalSeo = homeData?.page && !homeData.seo ? await getGlobalSeo() : null;

  const hero = (homeData?.sections?.hero ?? {
    autoplay: true,
    autoplayDelay: 6000,
    showArrows: true,
    showDots: true,
    scrollText: "Scroll To Discover",
    slides: [],
  }) as AdminHeroContent;

  // LOVE STORY DATA
  const loveStory =
    (homeData?.sections?.["love-story"] ?? {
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
    }) as AdminLoveStoryContent;

  // QUOTE DATA
  const quote = (homeData?.sections?.quote ?? {
    quote:
      "We don’t just take photographs.\nWe preserve how it felt.",

    backgroundImage:
      "/images/home/quote-banner.jpg",

    backgroundImageAlt:
      "Nikos Arvanitidis wedding photography",
  }) as AdminQuoteContent;

  const aboutPreview =
  (homeData?.sections?.["about-preview"] ?? {
    eyebrow: "About Nikos",

    headingLine1: "The Person",
    headingLine2: "Behind The Lens",

    description:
      "For me, photography is more than capturing beautiful images. It's about connection, presence and the little moments that make every story unforgettable.",

    buttonText: "Meet Nikos",
    buttonUrl: "/about",

    image:
      "/images/home/about-nikos-landscape.jpg",

    imageAlt:
      "Nikos Arvanitidis photographer",
  }) as AdminAboutPreviewContent;
  return (

    <div className="pb-20">

      {/* PAGE HEADER */}

      <div className="mb-8 flex flex-col justify-between gap-5 lg:flex-row lg:items-end">

        <div>

          <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.15em] text-black/35">

            <Link href="/admin/pages" className="hover:text-black">

              Pages

            </Link>



            <span>/</span>



            <span>Home</span>

          </div>



          <h1 className="mt-3 text-[32px] font-medium tracking-[-0.03em] text-[#1d1d1b]">

            Edit Home Page

          </h1>



          <p className="mt-2 max-w-2xl text-[13px] leading-6 text-black/45">

            Manage the existing homepage content and images without changing

            the frontend layout.

          </p>

        </div>



        <div className="flex flex-wrap gap-2">

          <a

            href="/"

            target="_blank"

            rel="noreferrer"

            className="border border-black/10 bg-white px-4 py-2.5 text-[11px]"

          >

            View Page

          </a>



          <button

            type="submit" form="home-page-settings" disabled={!homeData}


            className="bg-[#1d1d1b] px-5 py-2.5 text-[11px] font-medium text-white"

          >

            Save Changes

          </button>

        </div>

      </div>



      <div className="space-y-5">

        {/* HERO */}
        <HomeHeroSliderEditor initialData={hero} />

        {/* LOVE STORY */}
        <HomeLoveStoryEditor initialData={loveStory} />


  {/* QUOTE BANNER */}
  <HomeQuoteEditor initialData={quote} />


        {/* ABOUT PREVIEW */}
          <HomeAboutPreviewEditor
            initialData={aboutPreview}
          />



        <HomeWeddingFilmsEditor initialData={{ ...defaultWeddingFilmsContent, ...(homeData?.sections?.["wedding-films"] ?? {}) }} />

        <HomeGreeceDestinationsEditor initialData={{ ...defaultGreeceDestinationsContent, ...(homeData?.sections?.["greece-destinations"] ?? {}) }} />

        <HomePortfolioPreviewEditor initialData={{ ...defaultPortfolioPreviewContent, ...(homeData?.sections?.["portfolio-preview"] ?? {}) }} />

        <HomeTestimonialsEditor initialData={{ ...defaultTestimonialsContent, ...(homeData?.sections?.["testimonials"] ?? {}) }} />

        <HomeAwardsEditor initialData={{ ...defaultAwardsContent, ...(homeData?.sections?.["awards"] ?? {}) }} />

        <HomeLetsTalkEditor initialData={{ ...defaultLetsTalkContent, ...(homeData?.sections?.["lets-talk"] ?? {}) }} />

        <HomePageSettingsEditor page={homeData?.page ? { title: homeData.page.title, status: homeData.page.status, showInNav: homeData.page.showInNav, showInFooter: homeData.page.showInFooter } : null}
          seo={homeData?.seo ?? null} indexFallback={globalSeo?.robotsIndex ?? true} followFallback={globalSeo?.robotsFollow ?? true} />
      </div>

      {/* BOTTOM SAVE */}

      <div className="mt-6 flex flex-col justify-between gap-4 border border-black/5 bg-[#eee8e1] p-5 sm:flex-row sm:items-center">

        <div>

          <p className="text-[12px] font-medium text-[#1d1d1b]">

            Home Page Settings

          </p>



          <p className="mt-1 text-[10px] text-black/40">

            Save page settings and SEO. Individual sections have their own Save buttons.

          </p>

        </div>



        <button

          type="submit" form="home-page-settings" disabled={!homeData}


          className="bg-[#1d1d1b] px-6 py-3 text-[11px] font-medium text-white"

        >

          Save Home Page

        </button>

      </div>

    </div>

  );

}
