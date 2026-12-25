import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {getFilm,getFilmListing} from "@/lib/film-data";
import {getFilmPlayer} from "@/lib/film-video";
import {defaultFilmHero,defaultFilmCta,filmDefaults} from "@/lib/film-page-defaults";
import {filmMetadata} from "@/lib/film-seo";
import type {Metadata,ResolvingMetadata} from "next";
import LetsTalkCTA from "@/components/shared/LetsTalkCTA";

type FilmDetailPageProps = {
  params: Promise<{
    slug: string;
  }>;
};

export async function generateMetadata({params}:FilmDetailPageProps,parent:ResolvingMetadata):Promise<Metadata>{const {slug}=await params;const film=await getFilm(slug);if(!film)notFound();return filmMetadata(film,await parent,{title:film.title+" | Nikos Arvanitidis Films",description:film.description?.slice(0,160)||film.subtitle||undefined,canonical:"/films/"+film.slug,image:film.coverImageUrl||undefined,imageAlt:film.coverAlt||film.title});}
export default async function FilmDetailPage({
  params,
}: FilmDetailPageProps) {
  const { slug } = await params;

  const film = await getFilm(slug);

  if (!film) {
    notFound();
  }

  const data=await getFilmListing();
  const moreFilms=data.items.filter(item=>item.slug!==slug).slice(0,4);
  const hero=filmDefaults(defaultFilmHero,data.sections.hero);const cta=filmDefaults(defaultFilmCta,data.sections.cta);
  const ctaEnabled=data.page?.sections.find(section=>section.key==="cta")?.enabled!==false;
  const player=getFilmPlayer(film);
  const schema=film.customSchemaJson??(film.schemaType?{"@context":"https://schema.org","@type":film.schemaType,name:film.title,description:film.description||film.subtitle||undefined,thumbnailUrl:film.coverImageUrl||undefined,uploadDate:film.createdAt.toISOString(),url:film.canonicalUrl||`/films/${film.slug}`,...(player?player.kind==="embed"?{embedUrl:player.url}:{contentUrl:player.url}:{})}:null);

  return (
    <main className="bg-[var(--background)]">
      {schema && <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(schema).replace(/</g,"\\u003c")}} />}

      {/* INTRO */}
      <section className="pb-[34px] pt-[48px] text-center lg:pb-[42px] lg:pt-[58px]">
        <div className="container-main">
          <div className="mx-auto max-w-[760px]">

            <p className="mb-3 text-[8px] font-medium uppercase tracking-[0.28em] text-[var(--accent)]">
              {film.category && <Link href={`/films?category=${film.category.slug}`}>{film.category.name}</Link>}
            </p>

            <h1 className="font-[var(--font-serif)] text-[clamp(42px,4vw,64px)] font-normal leading-[1] tracking-[-0.025em]">
              {film.title}
            </h1>

            <p className="mt-3 text-[8px] font-medium uppercase tracking-[0.25em] text-[var(--text-muted)]">
              {film.subtitle}
            </p>

            <div className="mx-auto mt-5 h-px w-8 bg-[var(--accent)]" />

            <p className="mx-auto mt-6 max-w-[620px] font-[var(--font-serif)] text-[15px] leading-[1.75] text-[var(--text-muted)]">
              {film.description || hero.detailDescription}
            </p>
          </div>
        </div>
      </section>

      {/* VIDEO */}
      <section className="pb-[62px]">
        <div className="container-main">
          <div className="mx-auto max-w-[1040px]">

            <h2 className="mb-5 text-center font-[var(--font-serif)] text-[26px] font-normal">
              {film.subtitle}
            </h2>

            <div className="relative aspect-video overflow-hidden bg-[#2b2b2b]">
              {player?.kind === "embed" ? (
                <iframe src={player.url} title={film.title} className="h-full w-full" allow={`encrypted-media; picture-in-picture${film.autoplay?"; autoplay":""}${film.allowFullscreen?"; fullscreen":""}`} allowFullScreen={film.allowFullscreen} referrerPolicy="strict-origin-when-cross-origin" />
              ) : player?.kind === "direct" ? (
                <video
                  controls={film.showControls} autoPlay={film.autoplay} muted={film.muted} loop={film.loop} playsInline controlsList={film.allowFullscreen?undefined:"nofullscreen"} disablePictureInPicture={!film.allowFullscreen}
                  preload={film.preload==="auto"?"auto":film.preload==="none"?"none":"metadata"} aria-label={film.title}
                  poster={film.coverImageUrl||undefined}
                  className="h-full w-full object-cover"
                >
                  <source src={player.url} />
                  Your browser does not support the video tag.
                </video>
              ) : (
                <>
                  <Image
                    src={film.coverImageUrl||"/images/films/film-1.jpg"}
                    alt={film.coverAlt||film.title}
                    fill
                    className="object-cover opacity-55"
                  />

                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="text-center text-white">
                      <div className="mx-auto flex h-[72px] w-[72px] items-center justify-center rounded-full border border-white/90">
                        <span className="ml-[4px] h-0 w-0 border-b-[10px] border-l-[16px] border-t-[10px] border-b-transparent border-l-white border-t-transparent" />
                      </div>

                      <p className="mt-4 text-[8px] uppercase tracking-[0.25em] text-white/80">
                        {hero.comingSoon}
                      </p>
                    </div>
                  </div>
                </>
              )}
            </div>

          </div>
        </div>
      </section>

      {/* MORE FILMS */}
      <section className="pb-[58px]">
        <div className="container-main">

          <h2 className="text-center font-[var(--font-serif)] text-[34px] font-normal">
            {hero.moreHeading}
          </h2>

          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {moreFilms.map((item) => (
              <Link
                key={item.id}
                href={`/films/${item.slug}`}
                className="group block"
              >
                <div className="relative aspect-[16/9] overflow-hidden">
                  <Image
                    src={item.coverImageUrl||"/images/films/film-1.jpg"}
                    alt={item.coverAlt||item.title}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                    className="object-cover transition-transform duration-[900ms] group-hover:scale-[1.04]"
                  />

                  <div className="absolute inset-0 bg-black/10 transition group-hover:bg-black/20" />

                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="flex h-[44px] w-[44px] items-center justify-center rounded-full border border-white/90">
                      <span className="ml-[3px] h-0 w-0 border-b-[6px] border-l-[10px] border-t-[6px] border-b-transparent border-l-white border-t-transparent" />
                    </div>
                  </div>
                </div>

                <div className="pt-3 text-center">
                  <h3 className="font-[var(--font-serif)] text-[17px] font-normal">
                    {item.title}
                  </h3>

                  <p className="mt-2 text-[6px] font-medium uppercase tracking-[0.22em] text-[var(--text-muted)]">
                    {item.subtitle}
                  </p>
                </div>
              </Link>
            ))}
          </div>

          <div className="mt-9 text-center">
            <Link
              href="/films"
              className="inline-flex min-h-[40px] items-center border border-[var(--text)] px-6 text-[8px] font-medium uppercase tracking-[0.2em] transition hover:bg-[var(--text)] hover:text-[var(--background)]"
            >
              {hero.backText}
            </Link>
          </div>

        </div>
      </section>

      {ctaEnabled && <LetsTalkCTA content={cta} />}
    </main>
  );
}