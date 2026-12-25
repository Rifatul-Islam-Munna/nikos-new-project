import Image from "next/image";
import Link from "next/link";
import { notFound,permanentRedirect } from "next/navigation";
import type { Metadata,ResolvingMetadata } from "next";
import {getBlogPost,getBlogListing,blogDate} from "@/lib/blog-data";
import {defaultBlogHero,defaultBlogCta,blogDefaults} from "@/lib/blog-page-defaults";
import {blogMetadata} from "@/lib/blog-seo";
import LetsTalkCTA from "@/components/shared/LetsTalkCTA";

type BlogDetailPageProps = {
  params: Promise<{
    slug: string;
  }>;
};

export async function generateMetadata({params}:BlogDetailPageProps,parent:ResolvingMetadata):Promise<Metadata>{const {slug}=await params;const post=await getBlogPost(slug);if(!post)notFound();return blogMetadata({...post,secondaryKeywords:post.secondaryKeywords||post.tags.map(tag=>tag.name).join(",")},await parent,{title:post.title+" | Nikos Arvanitidis",description:post.excerpt||post.content?.slice(0,160)||undefined,canonical:"/blog/"+post.slug,image:post.coverImageUrl||undefined,imageAlt:post.coverAlt||post.title});}

export default async function BlogDetailPage({
  params,
}: BlogDetailPageProps) {
  const { slug } = await params;

  const post = await getBlogPost(slug);

  if (!post) {
    notFound();
  }

  if(slug!==post.slug)permanentRedirect(`/blog/${post.slug}`);
  const data=await getBlogListing();const relatedPosts=data.items.filter(item=>item.id!==post.id).slice(0,2);
  const hero=blogDefaults(defaultBlogHero,data.sections.hero),cta=blogDefaults(defaultBlogCta,data.sections.cta);
  const ctaEnabled=data.page?.sections.find(section=>section.key==="cta")?.enabled!==false;
  const schema=post.customSchemaJson??{"@context":"https://schema.org","@type":post.schemaType||"BlogPosting",headline:post.title,description:post.excerpt||undefined,author:post.authorName?{"@type":"Person",name:post.authorName}:undefined,datePublished:post.publishedAt?.toISOString(),dateModified:post.updatedAt.toISOString(),image:post.coverImageUrl||undefined,keywords:post.tags.map(tag=>tag.name).join(","),url:post.canonicalUrl||`/blog/${post.slug}`};

  return (
    <main className="bg-[var(--background)]">
      <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(schema).replace(/</g,"\\u003c")}} />

      {/* ARTICLE HEADER */}
      <section className="pb-[34px] pt-[48px] text-center lg:pb-[42px] lg:pt-[58px]">
        <div className="container-main">
          <div className="mx-auto max-w-[900px]">

            <p className="text-[8px] font-medium uppercase tracking-[0.28em] text-[var(--accent)]">
              {post.category && <Link href={`/blog?category=${post.category.slug}`}>{post.category.name}</Link>}
            </p>

            <h1 className="mt-4 font-[var(--font-serif)] text-[clamp(44px,5vw,76px)] font-normal leading-[0.98] tracking-[-0.03em]">
              {post.title}
            </h1>

            <div className="mx-auto mt-6 h-px w-8 bg-[var(--accent)]" />

            <p className="mt-5 text-[8px] uppercase tracking-[0.2em] text-[var(--text-muted)]">
              {blogDate(post.publishedAt??post.scheduledAt)}
            </p>

            <p className="mx-auto mt-5 max-w-[660px] font-[var(--font-serif)] text-[17px] leading-[1.65] text-[var(--text-muted)]">
              {post.excerpt}
            </p>

          </div>
        </div>
      </section>

      {/* HERO IMAGE */}
      <section className="pb-[44px]">
        <div className="container-main">
          <div className="relative aspect-[16/8.5] overflow-hidden">
            <Image
              src={post.coverImageUrl||"/images/blog/blog-1.jpg"}
              alt={post.coverAlt||post.title}
              fill
              priority
              sizes="100vw"
              className="object-cover"
            />
          </div>
        </div>
      </section>

      {/* ARTICLE CONTENT */}
      <article className="pb-[58px]">
        <div className="container-main">
          <div className="mx-auto max-w-[760px]">

            {post.content?.trim() ? post.content.split(/\n\s*\n/).map((paragraph,index)=><p key={index} className={index===0?"font-[var(--font-serif)] text-[18px] leading-[1.85] text-[var(--text-muted)]":"mt-5 text-[12px] leading-[1.9] text-[var(--text-muted)]"}>{paragraph}</p>) : <>
            <p className="font-[var(--font-serif)] text-[18px] leading-[1.85] text-[var(--text-muted)]">
              Greece offers some of the most beautiful settings in the world
              for weddings and destination celebrations. From dramatic island
              landscapes to elegant city venues, every location creates a
              different atmosphere and visual story.
            </p>

            <h2 className="mt-10 font-[var(--font-serif)] text-[36px] font-normal leading-[1.05]">
              Choosing The Right Location
            </h2>

            <p className="mt-5 text-[12px] leading-[1.9] text-[var(--text-muted)]">
              The right wedding location should reflect your personality,
              celebration style and the experience you want to create for your
              guests. Light, landscape, architecture and timing all play an
              important role in how the day feels and how it is photographed.
            </p>

            <p className="mt-5 text-[12px] leading-[1.9] text-[var(--text-muted)]">
              When planning a destination wedding, consider the season, sunset
              time, accessibility and the overall visual character of the
              venue. These details can completely change the final atmosphere
              of your wedding story.
            </p>

            {/* QUOTE */}
            <blockquote className="my-11 border-l border-[var(--accent)] pl-7">
              <p className="font-[var(--font-serif)] text-[28px] italic leading-[1.35]">
                “The most memorable photographs often come from moments that
                were never planned.”
              </p>
            </blockquote>

            <h2 className="font-[var(--font-serif)] text-[36px] font-normal leading-[1.05]">
              Creating Timeless Memories
            </h2>

            <p className="mt-5 text-[12px] leading-[1.9] text-[var(--text-muted)]">
              My approach is focused on natural emotion and honest
              storytelling. Rather than forcing every moment, I look for the
              gestures, expressions and interactions that make each
              celebration unique.
            </p>

            </>}
          </div>
        </div>
      </article>

      {/* RELATED POSTS */}
      {relatedPosts.length > 0 && (
        <section className="border-t border-[var(--border)] py-[48px]">
          <div className="container-main">

            <div className="text-center">
              <p className="text-[8px] font-medium uppercase tracking-[0.27em] text-[var(--accent)]">
                {hero.relatedEyebrow}
              </p>

              <h2 className="mt-3 font-[var(--font-serif)] text-[38px] font-normal">
                {hero.relatedHeading}
              </h2>
            </div>

            <div className="mt-8 grid gap-6 md:grid-cols-2">
              {relatedPosts.map((item) => (
                <Link
                  key={item.id}
                  href={`/blog/${item.slug}`}
                  className="group block"
                >
                  <div className="relative aspect-[16/9] overflow-hidden">
                    <Image
                      src={item.coverImageUrl||"/images/blog/blog-1.jpg"}
                      alt={item.coverAlt||item.title}
                      fill
                      sizes="(max-width: 768px) 100vw, 50vw"
                      className="object-cover transition-transform duration-[900ms] group-hover:scale-[1.035]"
                    />
                  </div>

                  <div className="pt-4">
                    <p className="text-[7px] uppercase tracking-[0.2em] text-[var(--accent)]">
                      {item.category?.name}
                    </p>

                    <h3 className="mt-2 font-[var(--font-serif)] text-[27px] font-normal leading-[1.1]">
                      {item.title}
                    </h3>
                  </div>
                </Link>
              ))}
            </div>

            <div className="mt-9 text-center">
              <Link
                href="/blog"
                className="inline-flex min-h-[40px] items-center border border-[var(--text)] px-6 text-[8px] font-medium uppercase tracking-[0.2em] transition hover:bg-[var(--text)] hover:text-[var(--background)]"
              >
                {hero.backText}
              </Link>
            </div>

          </div>
        </section>
      )}

      {ctaEnabled && <LetsTalkCTA content={cta} />}
    </main>
  );

}
