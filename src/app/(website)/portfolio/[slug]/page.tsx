import type { Metadata, ResolvingMetadata } from "next";
import { portfolioMetadata } from "@/lib/portfolio-seo";
import { getPortfolioListing } from "@/lib/portfolio-data";
import { defaultPortfolioHero, defaultPortfolioCta, portfolioDefaults } from "@/lib/portfolio-page-defaults";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getPortfolioItem } from "@/lib/portfolio-data";
import LetsTalkCTA from "@/components/shared/LetsTalkCTA";

type PortfolioDetailPageProps = {
  params: Promise<{
    slug: string;
  }>;
};

export async function generateMetadata({params}:PortfolioDetailPageProps,parent:ResolvingMetadata):Promise<Metadata>{
 const {slug}=await params;const item=await getPortfolioItem(slug);if(!item)return {robots:{index:false,follow:false}};
 const inherited=await parent;
 return portfolioMetadata(item,inherited,{title:item.title+" | Nikos Arvanitidis Photography",description:item.shortDescription||item.description?.slice(0,160)||undefined,canonical:new URL("/portfolio/"+encodeURIComponent(item.slug),inherited.metadataBase??"https://nikosarvanitidis.com").toString(),image:item.coverImageUrl||item.category?.coverImageUrl||undefined,imageAlt:item.coverAlt||item.title});
}

export default async function PortfolioDetailPage({
  params,
}: PortfolioDetailPageProps) {
  const { slug } = await params;

  const item = await getPortfolioItem(slug);
  if (!item) notFound();
  const category = { title: item.title, image: item.coverImageUrl || item.category?.coverImageUrl || "/images/portfolio/wedding.jpg", description: item.shortDescription ?? "" };
  const images = item.gallery;
  const {page,sections}=await getPortfolioListing();
  const presentation=portfolioDefaults(defaultPortfolioHero,sections.hero);
  const cta=portfolioDefaults(defaultPortfolioCta,sections.cta);
  const schema=item.customSchemaJson??(item.schemaType?{"@context":"https://schema.org","@type":item.schemaType,name:item.title,url:item.canonicalUrl||`https://nikosarvanitidis.com/portfolio/${item.slug}`}:null);

  return (
    <main className="bg-[var(--background)]">
      {schema && <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(schema).replace(/</g,"\\u003c")}} />}

      {/* HERO */}
      <section className="relative min-h-[520px] overflow-hidden lg:min-h-[620px]">
        <Image
          src={category.image}
          alt={item.coverAlt ?? item.title}
          fill
          priority
          className="object-cover"
        />

        <div className="absolute inset-0 bg-black/35" />

        <div className="absolute inset-0 flex items-center justify-center">
          <div className="px-6 text-center text-white">
            <p className="mb-4 text-[8px] font-medium uppercase tracking-[0.28em] text-white/75">
              {item.category ? <Link href={`/portfolio?category=${encodeURIComponent(item.category.slug)}`}>{item.category.name}</Link> : "Portfolio"}
            </p>

            <h1 className="font-[var(--font-serif)] text-[clamp(54px,7vw,100px)] font-normal uppercase leading-[0.9] tracking-[-0.03em]">
              {category.title}
            </h1>

            <div className="mx-auto mt-6 h-px w-10 bg-white/60" />

            <p className="mx-auto mt-5 max-w-[520px] whitespace-pre-line font-[var(--font-serif)] text-[17px] leading-[1.5] text-white/85">
              {category.description}
            </p>
          </div>
        </div>
      </section>

      {/* INTRO */}
      <section className="py-[42px] lg:py-[54px]">
        <div className="container-main">
          <div className="mx-auto max-w-[760px] text-center">
            <p className="text-[8px] font-medium uppercase tracking-[0.26em] text-[var(--accent)]">
              {presentation.detailEyebrow}
            </p>

            <h2 className="mt-4 font-[var(--font-serif)] text-[clamp(38px,4vw,60px)] font-normal leading-[1]">
              {presentation.detailHeadingLine1}
              <br />
              {presentation.detailHeadingLine2}
            </h2>

            <p className="mx-auto mt-5 max-w-[580px] text-[11px] leading-[1.8] text-[var(--text-muted)]">
              {item.description || presentation.detailDescription}
              {item.location && <span className="block">{item.location}</span>}
            </p>
          </div>
        </div>
      </section>

      {/* GALLERY */}
      <section className="pb-[54px]">
        <div className="container-main">
          <div className="columns-1 gap-4 sm:columns-2 lg:columns-3">
            {images.map((image, index) => (
              <div
                key={image.id}
                className="mb-4 break-inside-avoid overflow-hidden"
              >
                <Image
                  src={image.imageUrl}
                  alt={image.altText ?? `${item.title} gallery ${index + 1}`}
                  width={1200}
                  height={1600}
                  className="h-auto w-full transition-transform duration-700 hover:scale-[1.015]"
                />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* BACK */}
      <section className="pb-[46px] text-center">
        <Link
          href="/portfolio"
          className="inline-flex min-h-[42px] items-center border border-[var(--text)] px-6 text-[8px] font-medium uppercase tracking-[0.2em] transition-colors duration-300 hover:bg-[var(--text)] hover:text-[var(--background)]"
        >
          {presentation.backText}
        </Link>
      </section>

      {page?.sections.find(section=>section.key==="cta")?.enabled!==false && <LetsTalkCTA content={cta} />}
    </main>
  );
}