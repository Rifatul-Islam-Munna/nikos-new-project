import { Fragment } from "react";
import { legalDefaults, legalLinkAllowed, type LegalEditorData, type LegalKey } from "@/lib/legal-page-defaults";

function LinkedText({ text, transition }: { text: string; transition: boolean }) {
  const parts = [], pattern = /\[([^\]]+)\]\(([^)]+)\)/g;
  let previous = 0;
  for (const match of text.matchAll(pattern)) {
    parts.push(text.slice(previous, match.index));
    parts.push(legalLinkAllowed(match[2]) ? <a key={match.index} href={match[2]} className={`underline underline-offset-4${transition ? " transition-opacity hover:opacity-60" : ""}`}>{match[1]}</a> : match[0]);
    previous = match.index! + match[0].length;
  }
  parts.push(text.slice(previous));
  return <>{parts.map((part, index) => <Fragment key={index}>{part}</Fragment>)}</>;
}

export default function LegalPageContent({ pageKey, data }: { pageKey: LegalKey; data: LegalEditorData }) {
  return <main className="bg-[var(--background)]">
    {data.sections.find(section => section.key === "introduction")?.enabled && <section className="pb-[34px] pt-[52px] text-center lg:pt-[62px]">
      <div className="container-main">
        <p className="mb-3 text-[8px] font-medium uppercase tracking-[0.3em] text-[var(--accent)]">{data.hero.eyebrow}</p>
        <h1 className="font-[var(--font-serif)] text-[clamp(48px,5vw,76px)] font-normal leading-[0.95] tracking-[-0.03em]">{data.hero.title}</h1>
        <div className="mx-auto mt-5 h-px w-9 bg-[var(--accent)]" />
        <p className="mx-auto mt-5 max-w-[620px] font-[var(--font-serif)] text-[16px] leading-[1.65] text-[var(--text-muted)]">{data.hero.description}</p>
      </div>
    </section>}
    <section className="pb-[68px]">
      <div className="container-main">
        <article className="mx-auto max-w-[820px] border-t border-[var(--border)] pt-[40px]">
          {data.sections.filter(section => section.enabled).map(section => {
            const presentation = legalDefaults[pageKey].sections.find(item => item.key === section.key)!;
            const paragraphs = section.body.split(/\r?\n\s*\r?\n/).map((paragraph, index) => <p key={index} style={{ whiteSpace: "pre-line" }}><LinkedText text={paragraph} transition={presentation.transitionLinks} /></p>);
            return <section key={section.key} className="mb-10">
              <h2 className="font-[var(--font-serif)] text-[30px] font-normal leading-[1.1]">{section.title}</h2>
              <div className="mt-5 space-y-4 text-[11px] leading-[1.9] text-[var(--text-muted)]">{presentation.compact ? <div className="space-y-1">{paragraphs}</div> : paragraphs}</div>
            </section>;
          })}
        </article>
      </div>
    </section>
  </main>;
}
