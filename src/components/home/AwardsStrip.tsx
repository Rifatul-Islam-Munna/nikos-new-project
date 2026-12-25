import Image from "next/image";

import { defaultAwardsContent } from "@/lib/home-section-defaults";

export type AwardsContent = Partial<typeof defaultAwardsContent>;

export default function AwardsStrip({ content = {} }: { content?: AwardsContent }) {
  const data = { ...defaultAwardsContent, ...content };
  const awards = (data.items ?? defaultAwardsContent.items).filter(item => item.enabled !== false);
  return (
    <section className="bg-[var(--background)] py-[42px] lg:py-[52px]">
      <div className="container-main">
        <div className="mb-8 flex items-center justify-center gap-5">
          <span className="h-px w-16 bg-[var(--border)]" />

          <p className="text-[8px] font-medium uppercase tracking-[0.3em]">
            {data.heading}
          </p>

          <span className="h-px w-16 bg-[var(--border)]" />
        </div>

        <div className="grid grid-cols-2 items-center gap-8 sm:grid-cols-3 lg:grid-cols-6">
          {awards.map((award, index) => (
            <div
              key={`${award.image}-${index}`}
              className="relative mx-auto h-[58px] w-[130px] opacity-75 grayscale"
            >
              <Image
                src={award.image}
                alt={award.imageAlt}
                fill
                className="object-contain"
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}