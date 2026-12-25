import Image from "next/image";
import Link from "next/link";

import { defaultGreeceDestinationsContent } from "@/lib/home-section-defaults";

export type GreeceDestinationsContent = Partial<typeof defaultGreeceDestinationsContent>;

export default function GreeceDestinations({ content = {} }: { content?: GreeceDestinationsContent }) {
  const data = { ...defaultGreeceDestinationsContent, ...content };
  const destinations = (data.items ?? defaultGreeceDestinationsContent.items).filter(item => item.enabled !== false);
  return (
    <section className="bg-[var(--surface)]">
      <div className="grid min-h-[470px] lg:grid-cols-[1.18fr_0.82fr]">
        {/* LEFT IMAGE */}
        <div className="relative min-h-[360px] overflow-hidden lg:min-h-[470px]">
          <Image
            src={data.image || defaultGreeceDestinationsContent.image}
            alt={data.imageAlt}
            fill
            className="object-cover object-center"
          />

          {/* Fade into content */}
          <div className="pointer-events-none absolute inset-y-0 right-0 w-[32%] bg-gradient-to-r from-transparent via-[var(--surface)]/45 to-[var(--surface)]" />
        </div>

        {/* RIGHT CONTENT */}
        <div className="relative flex min-h-[470px] flex-col justify-center bg-[var(--surface)] px-10 py-12 lg:px-16 xl:px-20">
          {/* soft transition from image */}
          <div className="pointer-events-none absolute inset-y-0 -left-16 w-16 bg-gradient-to-r from-transparent to-[var(--surface)]" />

          <p className="mb-4 text-[8px] font-medium uppercase tracking-[0.28em] text-[var(--accent)]">
            {data.eyebrow}
          </p>

          <h2 className="font-[var(--font-serif)] text-[clamp(54px,5vw,82px)] font-normal uppercase leading-[0.92] tracking-[0.03em]">
            {data.heading}
          </h2>

          <div className="mt-7 grid grid-cols-2 gap-x-10 gap-y-2">
            {destinations.map((destination, index) => (
              <span
                key={`${destination.title}-${index}`}
                className="text-[8px] font-medium uppercase tracking-[0.22em] text-[var(--text-muted)]"
              >
                {destination.title}
              </span>
            ))}
          </div>

          <p className="mt-8 max-w-[330px] font-[var(--font-serif)] text-[19px] italic leading-[1.4] text-[var(--text-muted)]">
            {data.description}
          </p>

          <Link
            href={data.buttonUrl}
            className="mt-7 inline-flex w-fit items-center gap-4 text-[8px] font-medium uppercase tracking-[0.22em]"
          >
            {data.buttonText}
            <span aria-hidden="true">→</span>
          </Link>
        </div>
      </div>
    </section>
  );
}