"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
export type FilmCard={id:string;title:string;slug:string;subtitle:string;categoryId:string|null;coverImage:string;coverAlt:string};
type Category={id:string;name:string;slug:string};

function PlayIcon() {
  return (
    <div className="relative flex h-[70px] w-[70px] items-center justify-center">
      <span className="absolute inset-0 rounded-full border border-white/90" />

      <span className="ml-[4px] h-0 w-0 border-b-[9px] border-l-[15px] border-t-[9px] border-b-transparent border-l-white border-t-transparent" />
    </div>
  );
}

export default function FilmsGrid({films,categories,initialCategory}:{films:FilmCard[];categories:Category[];initialCategory?:string}) {
 const filmCategories=films.some(film=>film.categoryId===null)?[...categories,{id:"",name:"Uncategorized",slug:"uncategorized"}]:categories;
 const [activeCategory,setActiveCategory]=useState(categories.find(category=>category.slug===initialCategory)?.id??(initialCategory==="uncategorized"?"":filmCategories[0]?.id??""));
 const filteredFilms=films.filter(film=>film.categoryId===(activeCategory||null));
 return (
    <>
      {/* CATEGORY FILTER */}
      <div className="mb-[42px] flex justify-center">
        <div className="flex flex-wrap items-center justify-center border-y border-[var(--border)]">
          {filmCategories.map((category, index) => (
            <button
              key={category.id}
              type="button"
              aria-pressed={activeCategory === category.id}
              onClick={() => setActiveCategory(category.id)}
              className={`relative px-6 py-4 text-[8px] font-medium uppercase tracking-[0.22em] transition-colors duration-300 ${
                activeCategory === category.id
                  ? "text-[var(--text)]"
                  : "text-[var(--text-muted)]/55 hover:text-[var(--text)]"
              }`}
            >
              {category.name}

              {activeCategory === category.id && (
                <span className="absolute bottom-0 left-1/2 h-px w-[32px] -translate-x-1/2 bg-[var(--accent)]" />
              )}

              {index < filmCategories.length - 1 && (
                <span className="absolute right-0 top-1/2 h-[18px] w-px -translate-y-1/2 bg-[var(--border)]" />
              )}
            </button>
          ))}
        </div>
      </div>

      {/* FILMS */}
      {filteredFilms.length > 0 ? (
        <div className="grid gap-x-[34px] gap-y-[50px] md:grid-cols-2">
          {filteredFilms.map((film) => (
            <Link
              key={film.id}
              href={`/films/${film.slug}`}
              className="group block"
            >
              <div className="relative aspect-[16/9] overflow-hidden">
                <Image
                  src={film.coverImage}
                  alt={film.coverAlt}
                  fill
                  sizes="(max-width: 768px) 100vw, 50vw"
                  className="object-cover transition-transform duration-[1000ms] ease-out group-hover:scale-[1.035]"
                />

                <div className="absolute inset-0 bg-black/5 transition-colors duration-500 group-hover:bg-black/15" />

                <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                  <PlayIcon />
                </div>
              </div>

              <div className="pt-5 text-center">
                <h2 className="font-[var(--font-serif)] text-[25px] font-normal">
                  {film.title}
                </h2>

                <p className="mt-3 text-[7px] font-medium uppercase tracking-[0.3em] text-[var(--text-muted)]">
                  {film.subtitle}
                </p>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <div className="py-[70px] text-center">
          <p className="font-[var(--font-serif)] text-[25px] italic text-[var(--text-muted)]">
            Films coming soon.
          </p>
        </div>
      )}
    </>
  );
}
