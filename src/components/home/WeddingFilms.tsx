"use client";

import { defaultWeddingFilmsContent } from "@/lib/home-section-defaults";

import Image from "next/image";
import Link from "next/link";
import {
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react";

function PlayIcon() {
  return (
    <div className="relative flex h-[64px] w-[64px] items-center justify-center">
      {/* Outer animation */}
      <span className="absolute inset-0 animate-[ping_2.5s_ease-out_infinite] rounded-full border border-white/45" />

      {/* Inner pulse */}
      <span className="absolute inset-[6px] animate-[pulse_2s_ease-in-out_infinite] rounded-full border border-white/40" />

      {/* Main circle */}
      <span className="relative flex h-[54px] w-[54px] items-center justify-center rounded-full border border-white/90 bg-black/10 backdrop-blur-[2px] transition-all duration-500 group-hover:scale-110 group-hover:bg-white/15">
        <span className="ml-[3px] h-0 w-0 border-b-[7px] border-l-[11px] border-t-[7px] border-b-transparent border-l-white border-t-transparent" />
      </span>
    </div>
  );
}

export type WeddingFilmsContent = Partial<typeof defaultWeddingFilmsContent>;

export default function WeddingFilms({ content = {} }: { content?: WeddingFilmsContent }) {
  const data = { ...defaultWeddingFilmsContent, ...content };
  const films = (data.items ?? defaultWeddingFilmsContent.items).filter(item => item.enabled !== false);
  const sliderRef = useRef<HTMLDivElement>(null);

  const [isDragging, setIsDragging] = useState(false);

  const dragStartX = useRef(0);
  const dragStartScroll = useRef(0);
  const draggedDistance = useRef(0);

  const getScrollAmount = () => {
    const slider = sliderRef.current;

    if (!slider) {
      return 0;
    }

    const firstCard = slider.firstElementChild as HTMLElement | null;

    const cardWidth =
      firstCard?.offsetWidth ??
      slider.clientWidth / 3;

    const gap = 16;

    return cardWidth + gap;
  };

  const scrollNext = () => {
    const slider = sliderRef.current;

    if (!slider) {
      return;
    }

    const amount = getScrollAmount();

    const nearEnd =
      slider.scrollLeft + slider.clientWidth >=
      slider.scrollWidth - amount;

    if (nearEnd) {
      slider.scrollTo({
        left: 0,
        behavior: "smooth",
      });

      return;
    }

    slider.scrollBy({
      left: amount,
      behavior: "smooth",
    });
  };

  const scrollPrevious = () => {
    const slider = sliderRef.current;

    if (!slider) {
      return;
    }

    const amount = getScrollAmount();

    if (slider.scrollLeft <= 10) {
      slider.scrollTo({
        left: slider.scrollWidth,
        behavior: "smooth",
      });

      return;
    }

    slider.scrollBy({
      left: -amount,
      behavior: "smooth",
    });
  };

  const handlePointerDown = (
    e: ReactPointerEvent<HTMLDivElement>,
  ) => {
    const slider = sliderRef.current;

    if (!slider) {
      return;
    }

    setIsDragging(true);

    dragStartX.current = e.clientX;
    dragStartScroll.current = slider.scrollLeft;
    draggedDistance.current = 0;

    slider.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (
    e: ReactPointerEvent<HTMLDivElement>,
  ) => {
    const slider = sliderRef.current;

    if (!slider || !isDragging) {
      return;
    }

    const distance =
      e.clientX - dragStartX.current;

    draggedDistance.current = Math.abs(distance);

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

  const handlePointerCancel = () => {
    setIsDragging(false);
  };

  // Auto scroll
  useEffect(() => {
    const interval = window.setInterval(() => {
      if (!isDragging) {
        scrollNext();
      }
    }, 3500);

    return () => {
      window.clearInterval(interval);
    };
  }, [isDragging]);

  return (
    <section className="relative overflow-hidden bg-[var(--background)] py-[26px] lg:py-[32px]">
      <div className="container-main">
        <div className="grid items-center gap-7 lg:grid-cols-[0.63fr_2.5fr]">

          {/* LEFT CONTENT */}
          <div>
            <p className="mb-3 text-[8px] font-medium uppercase tracking-[0.27em] text-[var(--accent)]">
              {data.eyebrow}
            </p>

            <h2 className="font-[var(--font-serif)] text-[clamp(38px,3.1vw,54px)] font-normal uppercase leading-[1.02] tracking-[-0.02em]">
              {data.headingLine1}
              <br />
              {data.headingLine2}
            </h2>

            <Link
              href={data.buttonUrl}
              className="mt-5 inline-flex min-h-[38px] items-center border border-[var(--text)] px-5 text-[8px] font-medium uppercase tracking-[0.2em] transition-colors duration-300 hover:bg-[var(--text)] hover:text-[var(--background)]"
            >
              {data.buttonText}
              <span className="ml-3">▶</span>
            </Link>
          </div>

          {/* CAROUSEL */}
          <div className="relative">

            {/* Previous */}
            <button
              type="button"
              onClick={scrollPrevious}
              aria-label="Previous films"
              className="absolute -left-8 top-[36%] z-20 hidden -translate-y-1/2 text-[34px] font-light transition-all duration-300 hover:-translate-x-1 hover:opacity-50 xl:block"
            >
              ‹
            </button>

            {/* Slider */}
            <div
              ref={sliderRef}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerCancel}
              onPointerLeave={() => {
                if (isDragging) {
                  setIsDragging(false);
                }
              }}
              className={`flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth select-none touch-pan-y [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${
                isDragging
                  ? "cursor-grabbing snap-none"
                  : "cursor-grab"
              }`}
            >
              {films.map((film, index) => (
                <Link
                  key={`${film.slug}-${index}`}
                  href={film.link || "/films"}
                  draggable={false}
                  onClick={(e) => {
                    if (draggedDistance.current > 6) {
                      e.preventDefault();
                    }
                  }}
                  className="group min-w-[82%] snap-start sm:min-w-[48%] lg:min-w-[31.8%]"
                >
                  {/* IMAGE */}
                  <div className="relative aspect-[16/9] overflow-hidden">
                    <Image
                      src={film.image}
                      alt={film.imageAlt}
                      fill
                      draggable={false}
                      sizes="(max-width: 640px) 82vw, (max-width: 1024px) 48vw, 32vw"
                      className="pointer-events-none object-cover transition-transform duration-[900ms] ease-out group-hover:scale-[1.04]"
                    />

                    {/* Overlay */}
                    <div className="pointer-events-none absolute inset-0 bg-black/10 transition-colors duration-500 group-hover:bg-black/25" />

                    {/* Animated Play */}
                    <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                      <PlayIcon />
                    </div>
                  </div>

                  {/* INFO */}
                  <div className="pt-3">
                    <h3 className="font-[var(--font-serif)] text-[17px] font-normal uppercase leading-none">
                      {film.title}
                    </h3>

                    <p className="mt-2 text-[7px] font-medium uppercase tracking-[0.21em] text-[var(--text-muted)]">
                      {film.location}
                    </p>
                  </div>
                </Link>
              ))}
            </div>

            {/* Next */}
            <button
              type="button"
              onClick={scrollNext}
              aria-label="Next films"
              className="absolute -right-8 top-[36%] z-20 hidden -translate-y-1/2 text-[34px] font-light transition-all duration-300 hover:translate-x-1 hover:opacity-50 xl:block"
            >
              ›
            </button>

          </div>
        </div>
      </div>
    </section>
  );
}