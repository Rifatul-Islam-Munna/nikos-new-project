import Image from "next/image";

import { defaultAboutHeroContent, defaultAboutBiographyContent, resolveAboutContent } from "@/lib/about-section-defaults";

export type AboutHeroContent = Partial<typeof defaultAboutHeroContent>;
export type AboutBiographyContent = Partial<typeof defaultAboutBiographyContent>;

export default function AboutHero({ content = {}, biography = {}, showBiography = true }: { content?: AboutHeroContent; biography?: AboutBiographyContent; showBiography?: boolean }) {
  const data = resolveAboutContent(defaultAboutHeroContent, content);
  const bio = resolveAboutContent(defaultAboutBiographyContent, biography);
  return (
    <section className="bg-[var(--surface)]">
      <div className="grid min-h-[650px] lg:grid-cols-[1fr_1.08fr]">
        
        {/* LEFT CONTENT */}
        <div className="flex items-center">
          <div className="w-full px-8 py-14 sm:px-12 lg:px-[7vw] lg:py-14">
            
            <p className="mb-4 text-[9px] font-medium uppercase tracking-[0.26em] text-[var(--accent)]">
              {data.eyebrow}
            </p>

            <h1 className="font-[var(--font-serif)] text-[clamp(58px,5.5vw,92px)] font-normal leading-[0.95] tracking-[-0.03em]">
              {data.heading}
            </h1>

            <div className="mt-6 h-px w-9 bg-[var(--accent)]" />

            {showBiography && (<>
            <h2 className="mt-7 max-w-[600px] font-[var(--font-serif)] text-[clamp(25px,2.3vw,38px)] font-normal leading-[1.25]">
              {bio.headingLine1}
              <br />
              {bio.headingLine2}
            </h2>

            <div className="mt-8 max-w-[590px] space-y-5 text-[11px] leading-[1.8] text-[var(--text-muted)]">
              <p>
                {bio.paragraph1}
              </p>

              <p>
                {bio.paragraph2}
              </p>

              <p>
                {bio.paragraph3}
              </p>

              <p>
                {bio.paragraph4}
              </p>
            </div>
            </>)}
          </div>
        </div>

        {/* RIGHT IMAGE */}
        <div className="relative min-h-[560px] overflow-hidden lg:min-h-[650px]">
          <Image
            src={data.image || defaultAboutHeroContent.image}
            alt={data.imageAlt}
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 54vw"
            className="object-cover object-center"
          />

          {/* LEFT SOFT BLEND */}
          <div className="pointer-events-none absolute inset-y-0 left-0 w-[12%] bg-gradient-to-r from-[var(--surface)] via-[var(--surface)]/60 to-transparent" />

          {/* TOP SOFT BLEND */}
          <div className="pointer-events-none absolute inset-x-0 top-0 h-[7%] bg-gradient-to-b from-[var(--surface)]/35 to-transparent" />

          {/* BOTTOM SOFT BLEND */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[7%] bg-gradient-to-t from-[var(--surface)]/30 to-transparent" />

          {/* SIGNATURE */}
          <div className="absolute bottom-9 right-10 text-right text-white">
            <div className="font-[var(--font-serif)] text-[46px] italic leading-none drop-shadow-sm">
              {data.signature}
            </div>

            <div className="mt-3 text-[8px] font-medium uppercase tracking-[0.28em]">
              {data.signatureName}
            </div>
          </div>
        </div>

      </div>
    </section>
  );
}