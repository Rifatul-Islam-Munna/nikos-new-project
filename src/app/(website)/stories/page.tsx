import { pageMetadata } from "@/lib/global-seo";
import Image from "next/image";
import Link from "next/link";
import LetsTalkCTA from "@/components/shared/LetsTalkCTA";
import { getStoryListing } from "@/lib/story-data";
import { defaultStoryHero, defaultStoryCta, storyDefaults } from "@/lib/story-page-defaults";
import { notFound } from "next/navigation";
import type { Metadata, ResolvingMetadata } from "next";
type Props={searchParams:Promise<{category?:string}>};
export async function generateMetadata(_: unknown, parent: ResolvingMetadata): Promise<Metadata> {
  return pageMetadata("stories", "/stories", parent);
}

export default async function StoriesPage({searchParams}:Props) {
  const {category}=await searchParams;
  const data=await getStoryListing(category);
  if(data.page && data.page.status!=="PUBLISHED") notFound();
  const hero=storyDefaults(defaultStoryHero,data.sections.hero);
  const cta=storyDefaults(defaultStoryCta,data.sections.cta);
  const heroEnabled=data.page?.sections.find(section=>section.key==="hero")?.enabled!==false;
  const ctaEnabled=data.page?.sections.find(section=>section.key==="cta")?.enabled!==false;
  const stories=data.items.map(item=>({...item,coverImage:item.coverImageUrl||"/images/stories/story-1.jpg",category:item.category?.name??"",coverAlt:item.coverAlt||item.title}));
  const topStories=stories.slice(0,3);
  const wideStories=stories.slice(3);
  const schema=data.page?.seo?.customSchemaJson ?? (data.page?.seo?.schemaType ? {"@context":"https://schema.org","@type":data.page.seo.schemaType,name:data.page.seo.seoTitle||data.page.title,url:data.page.seo.canonicalUrl||"/stories"}:null);
  return (
    <main className="bg-[var(--background)]">
      {schema && <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(schema).replace(/</g,"\\u003c")}} />}

      {/* HERO / INTRO */}
      {heroEnabled && <section className="relative overflow-hidden pb-[42px] pt-[42px] lg:pb-[54px] lg:pt-[54px]">
        <div className="container-main">
          <div className="grid items-center gap-10 lg:grid-cols-[0.72fr_1.28fr]">

            {/* LEFT */}
            <div className="relative">
              <span className="pointer-events-none absolute -left-2 -top-20 font-[var(--font-serif)] text-[120px] uppercase leading-none tracking-[0.08em] text-black/[0.025] lg:text-[160px]">
                {hero.decorativeText}
              </span>

              <div className="relative z-10 max-w-[430px]">
                <p className="mb-4 text-[8px] font-medium uppercase tracking-[0.28em] text-[var(--accent)]">
                  {hero.eyebrow}
                </p>

                <h1 className="font-[var(--font-serif)] text-[clamp(48px,4.5vw,72px)] font-normal leading-[1.02] tracking-[-0.025em]">
                  {hero.heading}
                  <br />
                  {hero.accentHeading}
                </h1>

                <div className="mt-6 h-px w-10 bg-[var(--accent)]" />

                <p className="mt-6 max-w-[390px] font-[var(--font-serif)] text-[15px] leading-[1.7] text-[var(--text-muted)]">
                  {hero.description}
                </p>

                <Link
                  href={hero.buttonUrl}
                  className="mt-7 inline-flex items-center gap-4 text-[8px] font-medium uppercase tracking-[0.2em]"
                >
                  {hero.buttonText}
                  <span>→</span>
                </Link>
              </div>
            </div>

            {/* RIGHT FEATURE IMAGE */}
            <div className="relative">
              <div className="relative overflow-hidden bg-[#e9e2db] p-4 sm:p-6">
                <div className="relative aspect-[16/9] overflow-hidden">
                  <Image
                    src={hero.image || defaultStoryHero.image}
                    alt={hero.imageAlt}
                    fill
                    priority
                    className="object-cover"
                  />
                </div>

                {/* subtle decorative line pattern feel */}
                <div className="pointer-events-none absolute inset-0 border border-black/[0.03]" />
              </div>

              {/* SMALL CIRCLE BADGE */}
              <div className="absolute -bottom-5 -left-5 flex h-[72px] w-[72px] items-center justify-center rounded-full border border-[var(--accent)] bg-[var(--background)]">
                <span className="font-[var(--font-serif)] text-[24px] tracking-[-0.05em]">
                  {hero.badge}
                </span>
              </div>
            </div>

          </div>
        </div>
      </section>

      }

      {/* DIVIDER TITLE */}
      <section id="all-stories" className="pb-[26px] pt-[10px]">
        <div className="container-main">
          <div className="flex items-center justify-center gap-5">
            <div className="h-px w-[70px] bg-[var(--accent)]/60" />

            <p className="text-[8px] font-medium uppercase tracking-[0.28em] text-[var(--text-muted)]">
              {category ? <Link href="/stories">{data.categories.find(item=>item.slug===category)?.name??hero.collectionHeading} · All Stories</Link> : hero.collectionHeading}
            </p>

            <div className="h-px w-[70px] bg-[var(--accent)]/60" />
          </div>
        </div>
      </section>

      {/* TOP 3 STORIES */}
      <section className="pb-[18px]">
        <div className="container-main">
          <div className="grid gap-5 md:grid-cols-3">
            {topStories.map((story) => (
              <Link
                key={story.id}
                href={`/stories/${story.slug}`}
                className="group block overflow-hidden border border-black/[0.05] bg-[var(--surface)]"
              >
                <div className="relative aspect-[4/3] overflow-hidden">
                  <Image
                    src={story.coverImage}
                    alt={story.coverAlt}
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="object-cover transition-transform duration-[900ms] group-hover:scale-[1.035]"
                  />
                </div>

                <div className="px-5 pb-5 pt-4">
                  <p className="text-[7px] font-medium uppercase tracking-[0.2em] text-[var(--accent)]">
                    {story.category}
                  </p>

                  <h2 className="mt-3 font-[var(--font-serif)] text-[20px] font-normal leading-[1.2]">
                    {story.title}
                  </h2>

                  <div className="mt-7 inline-flex items-center gap-3 text-[7px] font-medium uppercase tracking-[0.18em]">
                    {hero.galleryLinkLabel}
                    <span className="transition-transform duration-300 group-hover:translate-x-1">
                      →
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* WIDE STORIES */}
      <section className="pb-[44px]">
        <div className="container-main">
          <div className="grid gap-5 lg:grid-cols-2">
            {wideStories.map((story) => (
              <Link
                key={story.id}
                href={`/stories/${story.slug}`}
                className="group block overflow-hidden border border-black/[0.05] bg-[var(--surface)]"
              >
                <div className="relative aspect-[16/7] overflow-hidden">
                  <Image
                    src={story.coverImage}
                    alt={story.coverAlt}
                    fill
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    className="object-cover transition-transform duration-[900ms] group-hover:scale-[1.035]"
                  />
                </div>

                <div className="px-5 pb-5 pt-4">
                  <p className="text-[7px] font-medium uppercase tracking-[0.2em] text-[var(--accent)]">
                    {story.category}
                  </p>

                  <h2 className="mt-2 font-[var(--font-serif)] text-[22px] font-normal leading-[1.15]">
                    {story.title}
                  </h2>

                  <div className="mt-6 inline-flex items-center gap-3 text-[7px] font-medium uppercase tracking-[0.18em]">
                    {hero.galleryLinkLabel}
                    <span className="transition-transform duration-300 group-hover:translate-x-1">
                      →
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {ctaEnabled && <LetsTalkCTA content={cta} />}
    </main>
  );
}
