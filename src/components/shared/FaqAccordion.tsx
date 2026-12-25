"use client";
import { useState } from "react";
type Item = { id: string; question: string; answer: string; categoryId: string | null };
export default function FaqAccordion({ items: faqs }: { items: Item[] }) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  return (
<section className="pb-[60px]">
        <div className="container-main">
          <div className="mx-auto max-w-[920px] border-t border-[var(--border)]">
            {faqs.map((faq, index) => {
              const isOpen = openIndex === index;

              return (
                <div
                  key={faq.id} data-category={faq.categoryId ?? undefined}
                  className="border-b border-[var(--border)]"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={`faq-answer-${faq.id}`}
                    id={`faq-question-${faq.id}`}
                    onClick={() =>
                      setOpenIndex(isOpen ? null : index)
                    }
                    className="flex w-full items-center justify-between gap-8 py-6 text-left"
                  >
                    <div className="flex items-start gap-5">
                      <span className="pt-[4px] font-[var(--font-serif)] text-[13px] text-[var(--accent)]">
                        {String(index + 1).padStart(2, "0")}
                      </span>

                      <h2 className="font-[var(--font-serif)] text-[22px] font-normal leading-[1.25]">
                        {faq.question}
                      </h2>
                    </div>

                    <span
                      className={`flex h-[32px] w-[32px] shrink-0 items-center justify-center rounded-full border border-[var(--border)] text-[18px] font-light transition-transform duration-300 ${
                        isOpen ? "rotate-45" : ""
                      }`}
                    >
                      +
                    </span>
                  </button>

                  <div
                    id={`faq-answer-${faq.id}`}
                    role="region"
                    aria-labelledby={`faq-question-${faq.id}`}
                    aria-hidden={!isOpen}
                    className={`grid transition-all duration-500 ease-in-out ${
                      isOpen
                        ? "grid-rows-[1fr] opacity-100"
                        : "grid-rows-[0fr] opacity-0"
                    }`}
                  >
                    <div className="overflow-hidden">
                      <p className="max-w-[760px] pb-6 pl-[38px] pr-14 text-[11px] leading-[1.85] text-[var(--text-muted)] sm:pl-[42px]">
                        {faq.answer}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
  );
}
