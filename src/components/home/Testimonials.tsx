"use client";

import {
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react";

import { defaultTestimonialsContent } from "@/lib/home-section-defaults";

export type TestimonialsContent = Partial<typeof defaultTestimonialsContent>;

export default function Testimonials({ content = {} }: { content?: TestimonialsContent }) {
  const data = { ...defaultTestimonialsContent, ...content };
  const testimonials = (data.items ?? defaultTestimonialsContent.items).filter(item => item.enabled !== false);
  const sliderRef = useRef<HTMLDivElement>(null);

  const [isDragging, setIsDragging] = useState(false);

  const dragStartX = useRef(0);
  const dragStartScroll = useRef(0);

  const scrollNext = () => {
    const slider = sliderRef.current;
    if (!slider) return;

    const amount = slider.clientWidth;

    const nearEnd =
      slider.scrollLeft + slider.clientWidth >=
      slider.scrollWidth - 20;

    if (nearEnd) {
      slider.scrollTo({
        left: 0,
        behavior: "smooth",
      });
    } else {
      slider.scrollBy({
        left: amount,
        behavior: "smooth",
      });
    }
  };

  const scrollPrevious = () => {
    const slider = sliderRef.current;
    if (!slider) return;

    const amount = slider.clientWidth;

    if (slider.scrollLeft <= 10) {
      slider.scrollTo({
        left: slider.scrollWidth,
        behavior: "smooth",
      });
    } else {
      slider.scrollBy({
        left: -amount,
        behavior: "smooth",
      });
    }
  };

  const handlePointerDown = (
    e: ReactPointerEvent<HTMLDivElement>,
  ) => {
    const slider = sliderRef.current;
    if (!slider) return;

    setIsDragging(true);

    dragStartX.current = e.clientX;
    dragStartScroll.current = slider.scrollLeft;

    slider.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (
    e: ReactPointerEvent<HTMLDivElement>,
  ) => {
    const slider = sliderRef.current;

    if (!slider || !isDragging) return;

    const distance =
      e.clientX - dragStartX.current;

    slider.scrollLeft =
      dragStartScroll.current - distance;
  };

  const handlePointerUp = (
    e: ReactPointerEvent<HTMLDivElement>,
  ) => {
    const slider = sliderRef.current;

    setIsDragging(false);

    if (
      slider &&
      slider.hasPointerCapture(e.pointerId)
    ) {
      slider.releasePointerCapture(e.pointerId);
    }
  };

  useEffect(() => {
    const interval = window.setInterval(() => {
      if (!isDragging) {
        scrollNext();
      }
    }, 4500);

    return () => {
      window.clearInterval(interval);
    };
  }, [isDragging]);

  return (
    <section className="bg-[var(--surface)] py-[30px] lg:py-[38px]">
      <div className="container-main">
        <div className="grid items-center gap-8 lg:grid-cols-[0.5fr_1.9fr_0.16fr]">

          {/* LEFT */}
          <div>
            <p className="mb-3 text-[7px] font-medium uppercase tracking-[0.28em] text-[var(--accent)]">
              {data.eyebrow}
            </p>

            <h2 className="font-[var(--font-serif)] text-[28px] font-normal uppercase leading-none">
              {data.heading}
            </h2>
          </div>

          {/* SLIDER */}
          <div className="relative overflow-hidden">
            <div
              ref={sliderRef}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={() => setIsDragging(false)}
              onPointerLeave={() => setIsDragging(false)}
              className={`flex snap-x snap-mandatory overflow-x-auto scroll-smooth select-none touch-pan-y [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${
                isDragging
                  ? "cursor-grabbing snap-none"
                  : "cursor-grab"
              }`}
            >
              {testimonials.map((testimonial, index) => (
                <div
                  key={`${testimonial.name}-${index}`}
                  className="min-w-full snap-start px-4 text-center"
                >
                  <blockquote className="mx-auto max-w-[720px] font-[var(--font-serif)] text-[18px] italic leading-[1.5] text-[var(--text)] md:text-[20px]">
                    “{testimonial.quote}”
                  </blockquote>

                  <p className="mt-3 text-[8px] font-medium uppercase tracking-[0.22em]">
                    {testimonial.name}
                  </p>

                  <p className="mt-1 text-[7px] uppercase tracking-[0.18em] text-[var(--text-muted)]">
                    {testimonial.location}
                  </p>

                  <p className="mt-3 text-[7px] tracking-[0.18em] text-[var(--text-muted)]">
                    {String(index + 1).padStart(2, "0")} /{" "}
                    {String(testimonials.length).padStart(2, "0")}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* ARROWS */}
          <div className="flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={scrollPrevious}
              aria-label="Previous testimonial"
              className="text-[22px] transition-opacity duration-300 hover:opacity-50"
            >
              ‹
            </button>

            <button
              type="button"
              onClick={scrollNext}
              aria-label="Next testimonial"
              className="text-[22px] transition-opacity duration-300 hover:opacity-50"
            >
              ›
            </button>
          </div>

        </div>
      </div>
    </section>
  );
}