import Image from "next/image";

export type QuoteBannerContent = {
  quote?: string;
  backgroundImage?: string;
  backgroundImageAlt?: string;
};

type QuoteBannerProps = {
  content?: QuoteBannerContent;
};

export default function QuoteBanner({
  content = {},
}: QuoteBannerProps) {
  const {
    quote =
      "We don’t just take photographs.\nWe preserve how it felt.",

    backgroundImage =
      "/images/home/quote-banner.jpg",

    backgroundImageAlt =
      "Wedding couple at sunset",
  } = content;

  const [firstLine, ...rest] =
    quote.split("\n");

  const secondLine =
    rest.join(" ").trim() ||
    "We preserve how it felt.";

  return (
    <section className="relative overflow-hidden">
      <div className="relative min-h-[330px] md:min-h-[380px] lg:min-h-[420px]">
        <Image
          src={backgroundImage}
          alt={backgroundImageAlt}
          fill
          className="object-cover object-center"
        />

        <div className="absolute inset-0 bg-black/35" />

        <div className="container-main relative z-10 flex min-h-[330px] items-center justify-center text-center text-white md:min-h-[380px] lg:min-h-[420px]">
          <div>
            <p className="mb-4 text-[9px] font-medium uppercase tracking-[0.24em]">
              {firstLine}
            </p>

            <h2 className="font-[var(--font-serif)] text-[clamp(36px,4.6vw,72px)] font-normal leading-[1.02] tracking-[-0.02em]">
              <em className="italic">
                {secondLine}
              </em>
            </h2>

            <div className="mx-auto mt-7 h-px w-12 bg-white/70" />
          </div>
        </div>
      </div>
    </section>
  );
}