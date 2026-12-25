import { pageMetadata } from "@/lib/global-seo";
import {getFilmListing} from "@/lib/film-data";
import {defaultFilmHero,defaultFilmCta,filmDefaults} from "@/lib/film-page-defaults";
import {notFound} from "next/navigation";
import type {Metadata,ResolvingMetadata} from "next";
type Props={searchParams:Promise<{category?:string}>};
export async function generateMetadata(_: unknown, parent: ResolvingMetadata): Promise<Metadata> {
  return pageMetadata("films", "/films", parent);
}
import FilmsGrid from "@/components/films/FilmsGrid";
import LetsTalkCTA from "@/components/shared/LetsTalkCTA";

export default async function FilmsPage({searchParams}:Props) {
 const {category}=await searchParams;const data=await getFilmListing();
 if(data.page&&data.page.status!=="PUBLISHED")notFound();
 const hero=filmDefaults(defaultFilmHero,data.sections.hero);const cta=filmDefaults(defaultFilmCta,data.sections.cta);
 const enabled=(key:string)=>data.page?.sections.find(section=>section.key===key)?.enabled!==false;
 const schema=data.page?.seo?.customSchemaJson??(data.page?.seo?.schemaType?{"@context":"https://schema.org","@type":data.page.seo.schemaType,name:data.page.seo.seoTitle||data.page.title,url:data.page.seo.canonicalUrl||"/films"}:null);
  return (
    <main className="bg-[var(--background)]">
      {schema && <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(schema).replace(/</g,"\\u003c")}} />}

      {/* INTRO */}
      {enabled("hero") && <section className="pb-[32px] pt-[48px] text-center lg:pt-[58px]">
        <div className="container-main">
          <p className="mb-3 text-[8px] font-medium uppercase tracking-[0.3em] text-[var(--accent)]">
            {hero.eyebrow}
          </p>

          <h1 className="font-[var(--font-serif)] text-[clamp(48px,4.8vw,74px)] font-normal leading-[0.96] tracking-[-0.03em]">
            {hero.heading}
          </h1>

          <p className="mx-auto mt-5 max-w-[620px] font-[var(--font-serif)] text-[16px] leading-[1.6] text-[var(--text-muted)]">
            {hero.description}
          </p>
        </div>
      </section>

      }

      {/* FILTER + FILMS */}
      <section className="pb-[56px]">
        <div className="container-main">
          <FilmsGrid key={category??""} categories={data.categories.map(c=>({id:c.id,name:c.name,slug:c.slug}))} initialCategory={category} films={data.items.map(item=>({id:item.id,title:item.title,slug:item.slug,subtitle:item.subtitle??"",categoryId:item.categoryId,coverImage:item.coverImageUrl||"/images/films/film-1.jpg",coverAlt:item.coverAlt||item.title}))} />
        </div>
      </section>

      {enabled("cta") && <LetsTalkCTA content={cta} />}

    </main>
  );
}
