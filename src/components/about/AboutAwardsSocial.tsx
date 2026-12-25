import Image from "next/image";
import Link from "next/link";
import { defaultAboutAwardsContent, defaultAboutSocialContent, resolveAboutContent, resolveAboutSocialContent } from "@/lib/about-section-defaults";

export type AboutAwardsContent = Partial<typeof defaultAboutAwardsContent>;
export type AboutSocialContent = Partial<typeof defaultAboutSocialContent>;

export default function AboutAwardsSocial({ awards = {}, social = {}, showAwards = true, showSocial = true }: { awards?: AboutAwardsContent; social?: AboutSocialContent; showAwards?: boolean; showSocial?: boolean }) {
  const awardData = resolveAboutContent(defaultAboutAwardsContent, awards);
  const socialData = resolveAboutSocialContent(social);
  if (!showAwards && !showSocial) return null;
  return (
    <section className="bg-[var(--background)] py-[42px] lg:py-[52px]">
      <div className="container-main">
        <div className="grid gap-10 lg:grid-cols-[0.95fr_1.05fr]">

          {/* AWARDS */}
          {showAwards && <div className="lg:border-r lg:border-[var(--border)] lg:pr-12">
            <h2 className="font-[var(--font-serif)] text-[40px] font-normal">
              {awardData.heading}
            </h2>

            <div className="mt-4 h-px w-8 bg-[var(--accent)]" />

            <div className="mt-8 flex flex-wrap items-center gap-10">
              <div className="relative h-[70px] w-[150px]">
                <Image
                  src={awardData.firstImage || defaultAboutAwardsContent.firstImage}
                  alt={awardData.firstImageAlt}
                  fill
                  className="object-contain"
                />
              </div>

              <div className="relative h-[60px] w-[190px]">
                <Image
                  src={awardData.secondImage || defaultAboutAwardsContent.secondImage}
                  alt={awardData.secondImageAlt}
                  fill
                  className="object-contain"
                />
              </div>
            </div>

            <Link
              href={awardData.buttonUrl || "/awards"}
              className="mt-8 inline-flex min-h-[42px] items-center border border-[var(--text)] px-6 text-[8px] font-medium uppercase tracking-[0.2em] transition-colors duration-300 hover:bg-[var(--text)] hover:text-[var(--background)]"
            >
              {awardData.buttonText}
              <span className="ml-5">→</span>
            </Link>
          </div>}

          {/* FOLLOW US */}
          {showSocial && <div className="lg:pl-2">
            <h2 className="font-[var(--font-serif)] text-[40px] font-normal">
              {socialData.heading}
            </h2>

            <div className="mt-4 h-px w-8 bg-[var(--accent)]" />

            <div className="mt-6 grid grid-cols-3 gap-3">
              {socialData.images.filter(image => image.enabled !== false).map((image, index) => (
              <a
                key={index}
                href={image.link || socialData.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group relative aspect-[4/3] overflow-hidden"
              >
                <Image
                  src={image.image || defaultAboutSocialContent.images[0].image}
                  alt={image.imageAlt}
                  fill
                  className="object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                />

                <div className="absolute inset-0 bg-black/0 transition-colors duration-500 group-hover:bg-black/10" />
              </a>
              ))}
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-8">
              <a
                href={socialData.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[8px] font-medium uppercase tracking-[0.2em] transition-opacity duration-300 hover:opacity-55"
              >
                {socialData.instagramLabel}
              </a>

              <a
                href={socialData.facebookUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[8px] font-medium uppercase tracking-[0.2em] transition-opacity duration-300 hover:opacity-55"
              >
                {socialData.facebookLabel}
              </a>

              <a
                href={socialData.emailUrl}
                className="text-[8px] font-medium uppercase tracking-[0.2em] transition-opacity duration-300 hover:opacity-55"
              >
                {socialData.emailLabel}
              </a>
            </div>
          </div>}

        </div>
      </div>
    </section>
  );
}