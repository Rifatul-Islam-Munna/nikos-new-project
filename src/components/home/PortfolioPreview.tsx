import Image from "next/image";
import Link from "next/link";


import { defaultPortfolioPreviewContent } from "@/lib/home-section-defaults";

export type PortfolioPreviewContent = Partial<typeof defaultPortfolioPreviewContent>;

export default function PortfolioPreview({ content = {} }: { content?: PortfolioPreviewContent }) {
  const data = { ...defaultPortfolioPreviewContent, ...content };
  const featuredPortfolio = (data.items ?? defaultPortfolioPreviewContent.items)
    .filter(item => item.enabled !== false)
    .slice(0, 6);

  return (
    <section className="bg-[var(--background)] py-[52px] lg:py-[64px]">
      <div className="container-main">
        <div className="grid items-center gap-10 lg:grid-cols-[0.58fr_1.9fr]">
          
          {/* LEFT CONTENT */}
          <div>
            <p className="mb-4 text-[8px] font-medium uppercase tracking-[0.28em] text-[var(--accent)]">
              {data.eyebrow}
            </p>

            <h2 className="font-[var(--font-serif)] text-[clamp(38px,3.4vw,54px)] font-normal uppercase leading-[1.05] tracking-[-0.02em]">
              {data.heading}
            </h2>

            <Link
              href={data.buttonUrl}
              className="mt-8 inline-flex items-center gap-4 text-[8px] font-medium uppercase tracking-[0.22em]"
            >
              {data.buttonText}
              <span aria-hidden="true">→</span>
            </Link>
          </div>

          {/* COLLAGE */}
          <div className="grid grid-cols-12 grid-rows-2 gap-[6px]">
            {featuredPortfolio[0] && (
              <Link
                href={featuredPortfolio[0].link || `/portfolio/${featuredPortfolio[0].slug}`}
                className="relative col-span-3 row-span-2 min-h-[360px] overflow-hidden"
              >
                <Image
                  src={featuredPortfolio[0].coverImage}
                  alt={featuredPortfolio[0].imageAlt}
                  fill
                  className="object-cover"
                />
              </Link>
            )}

            {featuredPortfolio[1] && (
              <Link
                href={featuredPortfolio[1].link || `/portfolio/${featuredPortfolio[1].slug}`}
                className="relative col-span-3 min-h-[175px] overflow-hidden"
              >
                <Image
                  src={featuredPortfolio[1].coverImage}
                  alt={featuredPortfolio[1].imageAlt}
                  fill
                  className="object-cover"
                />
              </Link>
            )}

            {featuredPortfolio[2] && (
              <Link
                href={featuredPortfolio[2].link || `/portfolio/${featuredPortfolio[2].slug}`}
                className="relative col-span-2 min-h-[175px] overflow-hidden"
              >
                <Image
                  src={featuredPortfolio[2].coverImage}
                  alt={featuredPortfolio[2].imageAlt}
                  fill
                  className="object-cover"
                />
              </Link>
            )}

            {featuredPortfolio[3] && (
              <Link
                href={featuredPortfolio[3].link || `/portfolio/${featuredPortfolio[3].slug}`}
                className="relative col-span-4 min-h-[175px] overflow-hidden"
              >
                <Image
                  src={featuredPortfolio[3].coverImage}
                  alt={featuredPortfolio[3].imageAlt}
                  fill
                  className="object-cover"
                />
              </Link>
            )}

            {featuredPortfolio[4] && (
              <Link
                href={featuredPortfolio[4].link || `/portfolio/${featuredPortfolio[4].slug}`}
                className="relative col-span-4 min-h-[175px] overflow-hidden"
              >
                <Image
                  src={featuredPortfolio[4].coverImage}
                  alt={featuredPortfolio[4].imageAlt}
                  fill
                  className="object-cover"
                />
              </Link>
            )}

            {featuredPortfolio[5] && (
              <Link
                href={featuredPortfolio[5].link || `/portfolio/${featuredPortfolio[5].slug}`}
                className="relative col-span-5 min-h-[175px] overflow-hidden"
              >
                <Image
                  src={featuredPortfolio[5].coverImage}
                  alt={featuredPortfolio[5].imageAlt}
                  fill
                  className="object-cover"
                />
              </Link>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}