import Image from "next/image";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { getStory, getStoryListing } from "@/lib/story-data";
import { defaultStoryHero, defaultStoryCta, storyDefaults } from "@/lib/story-page-defaults";
import { storyMetadata } from "@/lib/story-seo";
import type { Metadata, ResolvingMetadata } from "next";
import LetsTalkCTA from "@/components/shared/LetsTalkCTA";

type StoryDetailPageProps = {
  params: Promise<{
    slug: string;
  }>;
};

export async function generateMetadata({params}:StoryDetailPageProps,parent:ResolvingMetadata):Promise<Metadata>{const {slug}=await params;const story=await getStory(slug);if(!story)notFound();return storyMetadata(story,await parent,{title:story.title+" | Nikos Arvanitidis Photography",description:story.shortStory||story.storyContent?.slice(0,160)||undefined,canonical:"/stories/"+story.slug,image:story.coverImageUrl||undefined,imageAlt:story.coverAlt||story.title});}

export default async function StoryDetailPage({
  params,
}: StoryDetailPageProps) {
  const { slug } = await params;

  const story = await getStory(slug);

  if (!story) {
    notFound();
  }

  if(slug!==story.slug) permanentRedirect(`/stories/${story.slug}`);
  const data=await getStoryListing();
  const hero=storyDefaults(defaultStoryHero,data.sections.hero);
  const cta=storyDefaults(defaultStoryCta,data.sections.cta);
  const gallery=story.gallery;
  const ctaEnabled=data.page?.sections.find(section=>section.key==="cta")?.enabled!==false;
  const schema=story.customSchemaJson ?? (story.schemaType ? {"@context":"https://schema.org","@type":story.schemaType,name:story.title,description:story.shortStory||undefined,url:story.canonicalUrl||`/stories/${story.slug}`,image:story.coverImageUrl||undefined}:null);

  return (
    <main className="bg-[var(--background)]">
      {schema && <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(schema).replace(/</g,"\\u003c")}} />}

      {/* HERO */}
      <section className="relative min-h-[520px] overflow-hidden lg:min-h-[650px]">
        <Image
          src={story.coverImageUrl || "/images/stories/story-1.jpg"}
          alt={story.coverAlt||story.title}
          fill
          priority
          className="object-cover"
        />

        <div className="absolute inset-0 bg-black/35" />

        <div className="absolute inset-0 flex items-center justify-center">
          <div className="max-w-[900px] px-6 text-center text-white">
            <p className="mb-4 text-[8px] font-medium uppercase tracking-[0.28em] text-white/75">
              {story.category && <Link href={`/stories?category=${story.category.slug}`}>{story.category.name}</Link>}
            </p>

            <h1 className="font-[var(--font-serif)] text-[clamp(44px,6vw,88px)] font-normal leading-[0.95] tracking-[-0.03em]">
              {story.title}
            </h1>

            <div className="mx-auto mt-6 h-px w-10 bg-white/60" />
          </div>
        </div>
      </section>

      {/* STORY INTRO */}
      <section className="py-[42px] lg:py-[54px]">
        <div className="container-main">
          <div className="mx-auto max-w-[760px] text-center">
            <p className="text-[8px] font-medium uppercase tracking-[0.27em] text-[var(--accent)]">
              {hero.detailEyebrow}
            </p>

            <h2 className="mt-4 font-[var(--font-serif)] text-[clamp(36px,4vw,58px)] font-normal leading-[1.02]">
              {hero.detailHeading}
            </h2>

            <p className="mx-auto mt-6 max-w-[650px] font-[var(--font-serif)] text-[16px] leading-[1.75] text-[var(--text-muted)]">
              {story.storyContent || story.shortStory || hero.detailDescription}
            </p>
          </div>
        </div>
      </section>

      {/* GALLERY */}
      <section className="pb-[54px]">
        <div className="container-main">
          <div className="columns-1 gap-4 sm:columns-2 lg:columns-3">
            {gallery.map((image, index) => (
              <div
                key={image.id}
                className="mb-4 break-inside-avoid overflow-hidden"
              >
                <Image
                  src={image.imageUrl}
                  alt={image.altText || `${story.title} gallery ${index + 1}`}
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
          href="/stories"
          className="inline-flex min-h-[42px] items-center border border-[var(--text)] px-6 text-[8px] font-medium uppercase tracking-[0.2em] transition-colors duration-300 hover:bg-[var(--text)] hover:text-[var(--background)]"
        >
          {hero.backText}
        </Link>
      </section>

      {ctaEnabled && <LetsTalkCTA content={cta} />}
    </main>
  );
}
