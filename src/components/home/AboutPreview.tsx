import Image from "next/image";
import Link from "next/link";

export type AboutPreviewContent = {
  eyebrow?: string;

  headingLine1?: string;
  headingLine2?: string;

  description?: string;

  buttonText?: string;
  buttonUrl?: string;

  image?: string;
  imageAlt?: string;
};

type AboutPreviewProps = {
  content?: AboutPreviewContent;
};

export default function AboutPreview({
  content = {},
}: AboutPreviewProps) {
  const {
    eyebrow = "About Nikos",

    headingLine1 = "The Person",
    headingLine2 = "Behind The Lens",

    description =
      "For me, photography is more than capturing beautiful images. It's about connection, presence and the little moments that make every story unforgettable.",

    buttonText = "Meet Nikos",
    buttonUrl = "/about",

    image = "/images/home/about-nikos-landscape.jpg",
    imageAlt = "Nikos Arvanitidis photographer",
  } = content;

  return (
    <section className="bg-[var(--surface)] py-[28px] lg:py-[34px]">
      <div className="container-main">
        <div className="grid items-center gap-8 lg:grid-cols-[0.72fr_1.45fr]">
          {/* LEFT CONTENT */}
          <div className="relative">
            <p className="mb-4 text-[9px] font-medium uppercase tracking-[0.26em] text-[var(--accent)]">
              {eyebrow}
            </p>

            <h2 className="font-[var(--font-serif)] text-[clamp(42px,4.2vw,68px)] font-normal uppercase leading-[1.02] tracking-[-0.02em]">
              {headingLine1}
              <br />
              {headingLine2}
            </h2>

            <p className="mt-5 max-w-[390px] text-[12px] leading-7 text-[var(--text-muted)]">
              {description}
            </p>

            <Link
              href={buttonUrl}
              className="mt-6 inline-flex items-center gap-4 text-[9px] font-medium uppercase tracking-[0.2em]"
            >
              {buttonText}
              <span>→</span>
            </Link>
          </div>

          {/* RIGHT IMAGE WITH SOFT EDGE FADE */}
          <div className="relative w-full overflow-hidden">
            <Image
              src={image}
              alt={imageAlt}
              width={1600}
              height={900}
              sizes="(max-width: 1024px) 100vw, 65vw"
              className="block h-auto w-full"
              priority={false}
            />

            {/* LEFT FADE */}
            <div className="pointer-events-none absolute inset-y-0 left-0 w-[16%] bg-gradient-to-r from-[var(--surface)] via-[var(--surface)]/75 to-transparent" />

            {/* RIGHT FADE */}
            <div className="pointer-events-none absolute inset-y-0 right-0 w-[16%] bg-gradient-to-l from-[var(--surface)] via-[var(--surface)]/75 to-transparent" />

            {/* TOP FADE */}
            <div className="pointer-events-none absolute inset-x-0 top-0 h-[14%] bg-gradient-to-b from-[var(--surface)] via-[var(--surface)]/65 to-transparent" />

            {/* BOTTOM FADE */}
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[14%] bg-gradient-to-t from-[var(--surface)] via-[var(--surface)]/65 to-transparent" />
          </div>
        </div>
      </div>
    </section>
  );
}