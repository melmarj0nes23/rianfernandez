import React from "react";
import { ATELIER_FILMS } from "@/data/collections";

export default function FilmsPage() {
  return (
    <main className="mx-auto max-w-7xl px-6 py-16 lg:px-12 lg:py-24">
      <div className="border-b border-[#161412]/10 pb-10">
        <p className="text-[10px] uppercase tracking-[0.32em] text-[#A6895B]">
          Atelier Films &amp; Storybook Chapters
        </p>
        <h1 className="mt-3 font-editorial text-5xl font-normal text-[#161412] sm:text-6xl">
          Motion &amp; Savoir-Faire
        </h1>
        <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[#6E675F]">
          Cinematic monographs documenting hand-beading, architectural draping,
          and runway presentations from Alcala, Pangasinan to New York.
        </p>
      </div>

      <div className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-3">
        {ATELIER_FILMS.map((film) => (
          <article
            key={film.id}
            className="group border border-[#161412]/10 bg-[#F3EFEA] transition-colors hover:border-[#A6895B]"
          >
            <div className="relative aspect-[16/10] overflow-hidden bg-[#161412]">
              <img
                src={film.posterImage}
                alt={film.title}
                className="h-full w-full object-cover opacity-90 transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 flex items-center justify-center bg-[#161412]/25">
                <span className="flex h-12 w-12 items-center justify-center rounded-full border border-[#FAF8F5]/80 bg-[#161412]/40 text-xs text-[#FAF8F5] backdrop-blur-xs transition-transform group-hover:scale-110">
                  ▶
                </span>
              </div>
              <span className="absolute bottom-3 right-3 bg-[#161412]/75 px-2.5 py-1 text-[10px] tracking-[0.18em] text-[#FAF8F5]">
                {film.duration}
              </span>
            </div>
            <div className="p-6">
              <p className="text-[9px] uppercase tracking-[0.24em] text-[#A6895B]">
                {film.chapter}
              </p>
              <h2 className="mt-1.5 font-editorial text-2xl text-[#161412]">
                {film.title}
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-[#6E675F]">
                {film.synopsis}
              </p>
              <p className="mt-4 text-[10px] uppercase tracking-[0.2em] text-[#161412]/70">
                {film.location}
              </p>
            </div>
          </article>
        ))}
      </div>
    </main>
  );
}
