import { pageMetadata } from "@/lib/global-seo";
import type { Metadata, ResolvingMetadata } from "next";
import { notFound } from "next/navigation";
import LetsTalkCTA from "@/components/shared/LetsTalkCTA";
import FaqAccordion from "@/components/shared/FaqAccordion";
import { getFaqPage, getPublicFaqs } from "@/lib/faq-data";

export async function generateMetadata(_: unknown, parent: ResolvingMetadata): Promise<Metadata> {
  return pageMetadata("faq", "/faq", parent);
}
export default async function FAQPage() {
  const [{ data }, { items }] = await Promise.all([getFaqPage(), getPublicFaqs()]);
  if (!data.published) notFound();
  const schema = data.structuredData && data.collectionEnabled && items.length ? {
    "@context": "https://schema.org", "@type": "FAQPage",
    mainEntity: items.map(item => ({ "@type": "Question", name: item.question, acceptedAnswer: { "@type": "Answer", text: item.answer } })),
  } : null;
  return (
    <main className="bg-[var(--background)]">
      {schema && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />}
      {/* INTRO */}
      {data.heroEnabled && <section className="pb-[40px] pt-[52px] text-center lg:pb-[48px] lg:pt-[62px]">
        <div className="container-main">
          <p className="mb-3 text-[8px] font-medium uppercase tracking-[0.3em] text-[var(--accent)]">
            {data.hero.eyebrow}
          </p>

          <h1 className="font-[var(--font-serif)] text-[clamp(50px,5vw,80px)] font-normal leading-[0.95] tracking-[-0.03em]">
            {data.hero.heading}
            <br />
            {data.hero.accentHeading}
          </h1>

          <div className="mx-auto mt-5 h-px w-9 bg-[var(--accent)]" />

          <p className="mx-auto mt-5 max-w-[620px] font-[var(--font-serif)] text-[16px] leading-[1.65] text-[var(--text-muted)]">
            {data.hero.description}
          </p>
        </div>
      </section>}

      {data.collectionEnabled && <FaqAccordion items={items} />}

      {data.ctaEnabled && <LetsTalkCTA content={data.cta} />}
    </main>
  );
}