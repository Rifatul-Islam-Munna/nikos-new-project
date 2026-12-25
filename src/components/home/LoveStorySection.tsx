import Image from "next/image";
import Link from "next/link";

export type LoveStoryContent = {
  eyebrow?: string;

  headingLine1?: string;
  headingLine2?: string;
  headingLine3Prefix?: string;
  headingLine3Accent?: string;

  description?: string;

  buttonText?: string;
  buttonUrl?: string;

  mainImage?: string;
  mainImageAlt?: string;
  mainLink?: string;
  mainLocation?: string;
  mainTitle?: string;

  topImage?: string;
  topImageAlt?: string;
  topLink?: string;
  topLocation?: string;
  topTitle?: string;

  bottomImage?: string;
  bottomImageAlt?: string;
  bottomLink?: string;
  bottomLocation?: string;
  bottomTitle?: string;
};

type LoveStorySectionProps = {
  content?: LoveStoryContent;
};

export default function LoveStorySection({
  content = {},
}: LoveStorySectionProps) {
  const {
    eyebrow = "Love. Light. Story.",

    headingLine1 = "Your Love.",
    headingLine2 = "Your Place.",
    headingLine3Prefix = "Your",
    headingLine3Accent = "Story.",

    description =
      "We capture the real moments, the raw emotions and the beautiful details that make your day uniquely yours. Timeless imagery for the most important story you'll ever live.",

    buttonText = "Explore More",
    buttonUrl = "/stories",

    mainImage = "/images/home/story-main.jpg",
    mainImageAlt = "Stefanos and Konstantina wedding",
    mainLink = "/stories",
    mainLocation = "Sifnos",
    mainTitle = "Stefanos & Konstantina",

    topImage = "/images/home/story-top.jpg",
    topImageAlt = "Giorgos and Sissy wedding",
    topLink = "/stories",
    topLocation = "Spetses",
    topTitle = "Giorgos & Sissy",

    bottomImage = "/images/home/story-bottom.jpg",
    bottomImageAlt = "Johan and Sanje wedding",
    bottomLink = "/stories",
    bottomLocation = "Athens Riviera",
    bottomTitle = "Johan & Sanje",
  } = content;

  return (
    <section
      id="discover"
      className="bg-[var(--surface)] py-[36px] lg:py-[44px]"
    >
      <div className="container-main">
        <div className="grid items-stretch gap-[22px] lg:grid-cols-[1.05fr_0.7fr_0.85fr]">
          {/* LEFT CONTENT */}
          <div className="flex flex-col justify-center pr-4">
            <p className="mb-5 text-[8px] font-medium uppercase tracking-[0.28em] text-[var(--accent)]">
              {eyebrow}
            </p>

            <h2 className="font-[var(--font-serif)] text-[clamp(42px,3.1vw,58px)] font-normal uppercase leading-[1.02] tracking-[-0.025em]">
              <span className="block whitespace-nowrap">
                {headingLine1}
              </span>

              <span className="block whitespace-nowrap">
                {headingLine2}
              </span>

              <span className="block whitespace-nowrap">
                {headingLine3Prefix}{" "}
                <span className="text-[var(--accent)]">
                  {headingLine3Accent}
                </span>
              </span>
            </h2>

            <p className="mt-7 max-w-[330px] text-[11px] leading-[1.8] text-[var(--text-muted)]">
              {description}
            </p>

            <Link
              href={buttonUrl}
              className="mt-8 inline-flex w-fit items-center gap-4 text-[8px] font-medium uppercase tracking-[0.22em]"
            >
              {buttonText}
              <span aria-hidden="true">→</span>
            </Link>
          </div>

          {/* CENTER PORTRAIT IMAGE */}
          <Link
            href={mainLink}
            className="group relative min-h-[470px] overflow-hidden"
          >
            <Image
              src={mainImage}
              alt={mainImageAlt}
              fill
              className="object-cover transition-transform duration-700 group-hover:scale-[1.02]"
            />

            <div className="absolute inset-0 bg-black/5" />

            <div className="absolute bottom-0 left-0 right-0 p-5 text-white">
              <p className="mb-2 text-[7px] uppercase tracking-[0.24em] opacity-80">
                {mainLocation}
              </p>

              <h3 className="font-[var(--font-serif)] text-[20px] font-normal uppercase tracking-[0.02em]">
                {mainTitle}
              </h3>
            </div>
          </Link>

          {/* RIGHT STACKED IMAGES */}
          <div className="grid grid-rows-2 gap-[14px]">
            <Link
              href={topLink}
              className="group relative min-h-[228px] overflow-hidden"
            >
              <Image
                src={topImage}
                alt={topImageAlt}
                fill
                className="object-cover transition-transform duration-700 group-hover:scale-[1.02]"
              />

              <div className="absolute inset-0 bg-black/10" />

              <div className="absolute bottom-0 left-0 right-0 p-5 text-white">
                <p className="mb-1 text-[7px] uppercase tracking-[0.23em] opacity-80">
                  {topLocation}
                </p>

                <h3 className="font-[var(--font-serif)] text-[18px] font-normal uppercase">
                  {topTitle}
                </h3>
              </div>
            </Link>

            <Link
              href={bottomLink}
              className="group relative min-h-[228px] overflow-hidden"
            >
              <Image
                src={bottomImage}
                alt={bottomImageAlt}
                fill
                className="object-cover transition-transform duration-700 group-hover:scale-[1.02]"
              />

              <div className="absolute inset-0 bg-black/10" />

              <div className="absolute bottom-0 left-0 right-0 p-5 text-white">
                <p className="mb-1 text-[7px] uppercase tracking-[0.23em] opacity-80">
                  {bottomLocation}
                </p>

                <h3 className="font-[var(--font-serif)] text-[18px] font-normal uppercase">
                  {bottomTitle}
                </h3>
              </div>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}