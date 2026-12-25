import { pageMetadata } from "@/lib/global-seo";
import { notFound } from "next/navigation";
import type { Metadata, ResolvingMetadata } from "next";
import { portfolioMetadata } from "@/lib/portfolio-seo";
import { defaultPortfolioHero, defaultPortfolioCta, portfolioDefaults } from "@/lib/portfolio-page-defaults";
import Image from "next/image";
import Link from "next/link";
import LetsTalkCTA from "@/components/shared/LetsTalkCTA";
import { getPortfolioListing } from "@/lib/portfolio-data";

export async function generateMetadata({searchParams}: PageProps<"/portfolio">, parent:ResolvingMetadata):Promise<Metadata> {
 const query=await searchParams;const categorySlug=typeof query.category==="string"?query.category:undefined;
 const {page,sections,categories}=await getPortfolioListing(categorySlug);if(!page?.seo)return pageMetadata("portfolio", "/portfolio", parent);
 const inherited=await parent;
 const category=categories.find(category=>category.slug===categorySlug);
 const seo=category?{...page.seo,seoTitle:category.seoTitle||page.seo.seoTitle,metaDescription:category.metaDescription||page.seo.metaDescription,focusKeyword:category.focusKeyword||page.seo.focusKeyword,canonicalUrl:category.canonicalUrl||new URL("/portfolio?category="+encodeURIComponent(category.slug),inherited.metadataBase??"https://nikosarvanitidis.com").toString()}:page.seo;
 return portfolioMetadata(seo,inherited,{canonical:new URL("/portfolio",inherited.metadataBase??"https://nikosarvanitidis.com").toString(),twitterImageAlt:typeof sections["seo-images"]?.twitterImageAlt==="string"?sections["seo-images"].twitterImageAlt:undefined,imageAlt:typeof sections["seo-images"]?.ogImageAlt==="string"?sections["seo-images"].ogImageAlt:undefined});
}

export default async function PortfolioPage({ searchParams }: { searchParams: Promise<{ category?: string }> }) {
  const { category: categorySlug } = await searchParams;
  const { items, page, sections } = await getPortfolioListing(categorySlug);
  if(page && page.status!=="PUBLISHED")notFound();
  const hero=portfolioDefaults(defaultPortfolioHero,sections.hero);
  const cta=portfolioDefaults(defaultPortfolioCta,sections.cta);
  const enabled=(key:string)=>page?.sections.find(section=>section.key===key)?.enabled!==false;
  const schema = page?.seo?.customSchemaJson ?? (page?.seo?.schemaType ? {
    "@context": "https://schema.org", "@type": page.seo.schemaType,
    name: page.seo.seoTitle || page.title,
    ...(page.seo.canonicalUrl ? { url: page.seo.canonicalUrl } : {}),
  } : null);
  const portfolioCategories = items.map((item, index) => ({
    id: item.id, slug: item.slug, title: item.title,
    image: item.coverImageUrl || item.category?.coverImageUrl || "/images/portfolio/wedding.jpg",
    imageAlt: item.coverAlt ?? item.title,
    description: item.shortDescription ?? item.category?.description ?? "",
    number: String(index + 1).padStart(2, "0"),
    size: items.length % 2 === 1 && index === items.length - 1 ? "full" : "half",
  }));
  return (
    <main className="bg-[var(--background)]">
      {schema && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />}

      {/* INTRO */}
      {enabled("hero") && <section className="pb-[38px] pt-[48px] text-center lg:pb-[48px] lg:pt-[58px]">
        <div className="container-main">
          <p className="mb-3 text-[8px] font-medium uppercase tracking-[0.27em] text-[var(--accent)]">
            {hero.eyebrow}
          </p>

          <h1 className="font-[var(--font-serif)] text-[clamp(46px,4.2vw,70px)] font-normal leading-[0.98] tracking-[-0.025em]">
            {hero.heading}
          </h1>

          <p className="mt-1 font-[var(--font-serif)] text-[clamp(42px,4vw,66px)] italic leading-[0.98] text-[var(--accent)]">
            {hero.accentHeading}
          </p>

          <div className="mx-auto mt-5 h-px w-8 bg-[var(--accent)]" />

          <p className="mx-auto mt-5 max-w-[600px] font-[var(--font-serif)] text-[16px] leading-[1.55] text-[var(--text-muted)]">
            {hero.descriptionLine1}
            <br className="hidden sm:block" />
            {hero.descriptionLine2}
          </p>
        </div>
      </section>}

      {/* PORTFOLIO CATEGORIES */}
      <section className="pb-[18px]">
        <div className="mx-auto w-[calc(100%-32px)] max-w-[1540px]">
          <div className="grid grid-cols-1 gap-[6px] lg:grid-cols-2">

            {portfolioCategories.map((item) => (
              <Link
                key={item.id}
                href={`/portfolio/${item.slug}`}
                className={`group relative overflow-hidden ${
                  item.size === "full"
                    ? "lg:col-span-2"
                    : ""
                }`}
              >
                <div
                  className={`relative ${
                    item.size === "full"
                      ? "min-h-[320px] lg:min-h-[365px]"
                      : "min-h-[360px] lg:min-h-[435px]"
                  }`}
                >
                  <Image
                    src={item.image}
                    alt={item.imageAlt}
                    fill
                    sizes={
                      item.size === "full"
                        ? "100vw"
                        : "(max-width: 1024px) 100vw, 50vw"
                    }
                    className="object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-[1.035]"
                  />

                  {/* DARK OVERLAY */}
                  <div className="absolute inset-0 bg-black/20 transition-colors duration-500 group-hover:bg-black/30" />

                  {/* LEFT GRADIENT */}
                  <div className="absolute inset-y-0 left-0 w-[65%] bg-gradient-to-r from-black/55 via-black/20 to-transparent" />

                  {/* CONTENT */}
                  <div className="absolute inset-0 flex items-center">
                    <div className="ml-[24px] max-w-[260px] text-white sm:ml-[34px] lg:ml-[38px]">

                      <p className="font-[var(--font-serif)] text-[26px] font-normal leading-none">
                        {item.number}
                      </p>

                      <div className="mt-4 h-px w-[78px] bg-white/45" />

                      <h2 className="mt-5 font-[var(--font-serif)] text-[clamp(26px,2.2vw,38px)] font-normal uppercase leading-[1.02]">
                        {item.title}
                      </h2>

                      <p className="mt-4 whitespace-pre-line font-[var(--font-serif)] text-[14px] leading-[1.5] text-white/85">
                        {item.description}
                      </p>

                      <div className="mt-6 inline-flex items-center gap-4 text-[8px] font-medium uppercase tracking-[0.19em]">
                        {hero.galleryLinkLabel}

                        <span className="transition-transform duration-300 group-hover:translate-x-1">
                          →
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </Link>
            ))}

          </div>
        </div>
      </section>

      {enabled("cta") && <LetsTalkCTA content={cta} />}
    </main>
  );
}
