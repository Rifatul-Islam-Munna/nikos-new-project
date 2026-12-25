"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";

export type HomeHeroSlide = {
  image: string;
  imageAlt?: string;

  eyebrow?: string;

  titleLine1?: string;
  titleLine2?: string;

  locationText?: string;

  buttonText?: string;
  buttonUrl?: string;

  enabled?: boolean;
};

type HomeHeroProps = {
  slides?: HomeHeroSlide[];

  autoplay?: boolean;
  autoplayDelay?: number;

  showArrows?: boolean;
  showDots?: boolean;

  scrollText?: string;
};

const fallbackSlides: HomeHeroSlide[] = [
  {
    image: "/images/home/hero.jpg",

    imageAlt:
      "Nikos Arvanitidis destination wedding photography",

    eyebrow:
      "Destination Wedding Photographer",

    titleLine1: "Nikos",
    titleLine2: "Arvanitidis",

    locationText: "Based in Greece",

    buttonText: "View The Stories",
    buttonUrl: "/stories",

    enabled: true,
  },
];

export default function HomeHero({
  slides = fallbackSlides,

  autoplay = true,
  autoplayDelay = 6000,

  showArrows = true,
  showDots = true,

  scrollText = "Scroll To Discover",
}: HomeHeroProps) {
  const activeSlides = slides.filter(
    (slide) => slide.enabled !== false
  );

  const safeSlides =
    activeSlides.length > 0
      ? activeSlides
      : fallbackSlides;

  const [currentIndex, setCurrentIndex] =
    useState(0);

  useEffect(() => {
    if (
      !autoplay ||
      safeSlides.length <= 1
    ) {
      return;
    }

    const timer = window.setInterval(() => {
      setCurrentIndex((current) =>
        current === safeSlides.length - 1
          ? 0
          : current + 1
      );
    }, autoplayDelay);

    return () => {
      window.clearInterval(timer);
    };
  }, [
    autoplay,
    autoplayDelay,
    safeSlides.length,
  ]);

  useEffect(() => {
    if (currentIndex >= safeSlides.length) {
      setCurrentIndex(0);
    }
  }, [currentIndex, safeSlides.length]);

  const previousSlide = () => {
    setCurrentIndex((current) =>
      current === 0
        ? safeSlides.length - 1
        : current - 1
    );
  };

  const nextSlide = () => {
    setCurrentIndex((current) =>
      current === safeSlides.length - 1
        ? 0
        : current + 1
    );
  };

  return (
    <section className="relative min-h-[760px] overflow-hidden">
      {safeSlides.map((slide, index) => (
        <div
          key={`${slide.image}-${index}`}
          className={`absolute inset-0 transition-opacity duration-1000 ${
            index === currentIndex
              ? "z-0 opacity-100"
              : "pointer-events-none opacity-0"
          }`}
        >
          <Image
            src={slide.image}
            alt={
              slide.imageAlt ??
              "Nikos Arvanitidis Photography"
            }
            fill
            priority={index === 0}
            sizes="100vw"
            className="object-cover object-center"
          />
        </div>
      ))}

      <div className="absolute inset-0 z-[1] bg-black/15" />

      <div className="container-main relative z-10 flex min-h-[760px] items-center">
        <div
          key={currentIndex}
          className="max-w-[650px] animate-[heroFade_0.8s_ease-out] text-white"
        >
          {safeSlides[currentIndex].eyebrow && (
            <p className="mb-6 text-[10px] font-medium uppercase tracking-[0.28em]">
              {safeSlides[currentIndex].eyebrow}
            </p>
          )}

          <h1 className="font-[var(--font-serif)] text-[clamp(64px,6vw,100px)] font-normal uppercase leading-[0.92] tracking-[-0.02em]">
            {safeSlides[currentIndex]
              .titleLine1 ?? "Nikos"}

            <br />

            {safeSlides[currentIndex]
              .titleLine2 ?? "Arvanitidis"}
          </h1>

          {safeSlides[currentIndex]
            .locationText && (
            <p className="mt-6 text-[10px] font-medium uppercase tracking-[0.26em]">
              {
                safeSlides[currentIndex]
                  .locationText
              }
            </p>
          )}

          <div className="mt-5 h-px w-12 bg-white/70" />

          {safeSlides[currentIndex]
            .buttonText &&
            safeSlides[currentIndex]
              .buttonUrl && (
              <Link
                href={
                  safeSlides[currentIndex]
                    .buttonUrl!
                }
                className="mt-8 inline-flex min-h-[44px] items-center border border-white/60 px-6 text-[9px] font-medium uppercase tracking-[0.2em] transition duration-300 hover:bg-white hover:text-black"
              >
                {
                  safeSlides[currentIndex]
                    .buttonText
                }
              </Link>
            )}
        </div>
      </div>

      {showArrows &&
        safeSlides.length > 1 && (
          <>
            <button
              type="button"
              onClick={previousSlide}
              aria-label="Previous slide"
              className="absolute left-5 top-1/2 z-20 hidden h-12 w-12 -translate-y-1/2 items-center justify-center border border-white/40 text-xl text-white transition hover:bg-white hover:text-black md:flex"
            >
              ←
            </button>

            <button
              type="button"
              onClick={nextSlide}
              aria-label="Next slide"
              className="absolute right-5 top-1/2 z-20 hidden h-12 w-12 -translate-y-1/2 items-center justify-center border border-white/40 text-xl text-white transition hover:bg-white hover:text-black md:flex"
            >
              →
            </button>
          </>
        )}

      {showDots &&
        safeSlides.length > 1 && (
          <div className="absolute bottom-8 left-1/2 z-20 flex -translate-x-1/2 items-center gap-3">
            {safeSlides.map((_, index) => (
              <button
                key={index}
                type="button"
                onClick={() =>
                  setCurrentIndex(index)
                }
                aria-label={`Go to slide ${
                  index + 1
                }`}
                className={`h-[5px] transition-all duration-300 ${
                  currentIndex === index
                    ? "w-8 bg-white"
                    : "w-4 bg-white/45"
                }`}
              />
            ))}
          </div>
        )}

      <div className="absolute right-6 top-1/2 z-20 hidden -translate-y-1/2 text-white xl:block">
        <a
          href="#discover"
          className="flex flex-col items-center gap-4"
        >
          <span
            className="text-[8px] font-medium uppercase tracking-[0.28em] text-white/80"
            style={{
              writingMode: "vertical-rl",
            }}
          >
            {scrollText}
          </span>

          <span className="h-10 w-px bg-white/70" />

          <span className="text-lg leading-none">
            ↓
          </span>
        </a>
      </div>
    </section>
  );
}