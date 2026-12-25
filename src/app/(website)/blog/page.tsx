import { pageMetadata } from "@/lib/global-seo";
import type { Metadata,ResolvingMetadata } from "next";
import Image from "next/image";
import Link from "next/link";
import LetsTalkCTA from "@/components/shared/LetsTalkCTA";
import {getBlogListing,blogDate} from "@/lib/blog-data";
import {defaultBlogHero,defaultBlogCta,blogDefaults} from "@/lib/blog-page-defaults";
import {notFound} from "next/navigation";
type Props={searchParams:Promise<{category?:string;tag?:string}>};

export async function generateMetadata(_: unknown, parent: ResolvingMetadata): Promise<Metadata> {
  return pageMetadata("blog", "/blog", parent);
}

export default async function BlogPage({searchParams}:Props) {
 const {category,tag}=await searchParams;const data=await getBlogListing(category,tag);
 if(data.page&&data.page.status!=="PUBLISHED")notFound();
 const hero=blogDefaults(defaultBlogHero,data.sections.hero),cta=blogDefaults(defaultBlogCta,data.sections.cta);
 const enabled=(key:string)=>data.page?.sections.find(section=>section.key===key)?.enabled!==false;
 const posts=data.items.map(post=>({...post,category:post.category?.name??"",coverImage:post.coverImageUrl||"/images/blog/blog-1.jpg",coverAlt:post.coverAlt||post.title,date:blogDate(post.publishedAt??post.scheduledAt)}));
 const featuredPost=enabled("featured")?(posts.find(post=>post.featured)??posts[0]):undefined;
 const remainingPosts=posts.filter(post=>post.id!==featuredPost?.id);
 const schema=data.page?.seo?.customSchemaJson??(data.page?.seo?.schemaType?{"@context":"https://schema.org","@type":data.page.seo.schemaType,name:data.page.title,url:data.page.seo.canonicalUrl||"/blog"}:null);
 return (
    <main className="bg-[var(--background)]">
      {schema && <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(schema).replace(/</g,"\\u003c")}} />}

      {/* INTRO */}
      {enabled("hero") && <section className="pb-[38px] pt-[50px] text-center lg:pb-[46px] lg:pt-[60px]">
        <div className="container-main">
          <p className="mb-3 text-[8px] font-medium uppercase tracking-[0.3em] text-[var(--accent)]">
            {hero.eyebrow}
          </p>

          <h1 className="font-[var(--font-serif)] text-[clamp(50px,5vw,80px)] font-normal leading-[0.95] tracking-[-0.03em]">
            {hero.heading}
            <br />
            {hero.accentHeading}
          </h1>

          <p className="mt-2 font-[var(--font-serif)] text-[clamp(30px,3vw,46px)] italic leading-none text-[var(--accent)]">
            {hero.subheading}
          </p>

          <div className="mx-auto mt-5 h-px w-9 bg-[var(--accent)]" />

          <p className="mx-auto mt-5 max-w-[620px] font-[var(--font-serif)] text-[16px] leading-[1.65] text-[var(--text-muted)]">
            {hero.description}
          </p>
        </div>
      </section>

      }

      {/* FEATURED POST */}
      {featuredPost && <section className="pb-[48px]">
        <div className="container-main">
          <Link
            href={`/blog/${featuredPost.slug}`}
            className="group grid overflow-hidden bg-[var(--surface)] lg:grid-cols-[1.35fr_0.65fr]"
          >
            <div className="relative min-h-[360px] overflow-hidden lg:min-h-[500px]">
              <Image
                src={featuredPost.coverImage}
                alt={featuredPost.coverAlt}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 68vw"
                className="object-cover transition-transform duration-[1100ms] group-hover:scale-[1.025]"
              />

              <div className="absolute inset-0 bg-black/5 transition-colors duration-500 group-hover:bg-black/10" />
            </div>

            <div className="flex items-center px-8 py-10 lg:px-12">
              <div>
                <p className="text-[7px] font-medium uppercase tracking-[0.25em] text-[var(--accent)]">
                  {hero.featuredLabel}
                </p>

                <p className="mt-4 text-[7px] uppercase tracking-[0.2em] text-[var(--text-muted)]">
                  {featuredPost.category}
                </p>

                <h2 className="mt-4 font-[var(--font-serif)] text-[clamp(34px,3.4vw,52px)] font-normal leading-[1.05]">
                  {featuredPost.title}
                </h2>

                <p className="mt-5 text-[11px] leading-[1.8] text-[var(--text-muted)]">
                  {featuredPost.excerpt}
                </p>

                <p className="mt-5 text-[7px] uppercase tracking-[0.18em] text-[var(--text-muted)]">
                  {featuredPost.date}
                </p>

                <div className="mt-7 inline-flex items-center gap-4 text-[8px] font-medium uppercase tracking-[0.2em]">
                  {hero.featuredLinkText}
                  <span className="transition-transform duration-300 group-hover:translate-x-1">
                    →
                  </span>
                </div>
              </div>
            </div>
          </Link>
        </div>
      </section>

      }

      {/* BLOG GRID */}
      <section className="pb-[56px]">
        <div className="container-main">
          <div className="grid gap-x-6 gap-y-11 md:grid-cols-2">
            {remainingPosts.map((post) => (
              <Link
                key={post.id}
                href={`/blog/${post.slug}`}
                className="group block"
              >
                <div className="relative aspect-[16/10] overflow-hidden">
                  <Image
                    src={post.coverImage}
                    alt={post.coverAlt}
                    fill
                    sizes="(max-width: 768px) 100vw, 50vw"
                    className="object-cover transition-transform duration-[1000ms] group-hover:scale-[1.035]"
                  />

                  <div className="absolute inset-0 bg-black/0 transition group-hover:bg-black/10" />
                </div>

                <div className="pt-4">
                  <div className="flex flex-wrap items-center gap-4">
                    <p className="text-[7px] font-medium uppercase tracking-[0.22em] text-[var(--accent)]">
                      {post.category}
                    </p>

                    <span className="h-px w-5 bg-[var(--border)]" />

                    <p className="text-[7px] uppercase tracking-[0.18em] text-[var(--text-muted)]">
                      {post.date}
                    </p>
                  </div>

                  <h2 className="mt-3 font-[var(--font-serif)] text-[29px] font-normal leading-[1.08]">
                    {post.title}
                  </h2>

                  <p className="mt-4 max-w-[580px] text-[10px] leading-[1.75] text-[var(--text-muted)]">
                    {post.excerpt}
                  </p>

                  <div className="mt-5 inline-flex items-center gap-3 text-[7px] font-medium uppercase tracking-[0.2em]">
                    {hero.cardLinkText}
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

      {enabled("cta") && <LetsTalkCTA content={cta} />}
    </main>
  );
}