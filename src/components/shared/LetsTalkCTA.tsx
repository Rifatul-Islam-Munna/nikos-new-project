import Image from "next/image";
import Link from "next/link";

import { defaultLetsTalkContent } from "@/lib/home-section-defaults";

export type LetsTalkContent = Partial<typeof defaultLetsTalkContent>;

export default function LetsTalkCTA({ content = {} }: { content?: LetsTalkContent }) {
  const data = { ...defaultLetsTalkContent, ...content };
  return (
    <section className="relative overflow-hidden">
      <div className="relative min-h-[300px] lg:min-h-[360px]">
        <Image
          src={data.image || defaultLetsTalkContent.image}
          alt={data.imageAlt}
          fill
          className="object-cover object-center"
        />

        {/* Dark cinematic overlay */}
        <div className="absolute inset-0 bg-black/55" />

        <div className="container-main relative z-10 flex min-h-[300px] items-center justify-center text-center text-white lg:min-h-[360px]">
          <div>
            <p className="mb-4 text-[8px] font-medium uppercase tracking-[0.3em]">
              {data.eyebrow}
            </p>

            <h2 className="font-[var(--font-serif)] text-[clamp(52px,5vw,82px)] font-normal leading-none tracking-[-0.02em]">
              {data.heading}
            </h2>

            <Link
              href={data.buttonUrl}
              className="mt-8 inline-flex min-h-[44px] items-center border border-white/70 px-7 text-[8px] font-medium uppercase tracking-[0.22em] transition duration-300 hover:bg-white hover:text-black"
            >
              {data.buttonText}
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}