import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { AtelierFilm, getEmbedVideoUrl } from "@/data/collections";
import { useAtelier } from "@/context/AtelierContext";

export default function FilmsPage() {
  const { films } = useAtelier();
  const [activeFilm, setActiveFilm] = useState<AtelierFilm | null>(null);

  useEffect(() => {
    if (!activeFilm) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActiveFilm(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeFilm]);

  const embed = activeFilm ? getEmbedVideoUrl(activeFilm.videoUrl) : null;

  return (
    <main className="mx-auto max-w-7xl px-6 pt-8 pb-16 lg:px-12 lg:pt-12 lg:pb-20">
      <div className="border-b border-[#161412]/10 pb-10">
        <p className="text-[11px] font-medium uppercase tracking-[0.3em] text-[#7D633A]">
          Atelier Films &amp; Storybook Chapters
        </p>
        <h1 className="mt-3 font-editorial text-5xl font-normal text-[#161412] sm:text-6xl">
          Motion &amp; Savoir-Faire
        </h1>
        <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[#4A443E]">
          Cinematic monographs documenting hand-beading, architectural draping,
          and runway presentations from Alcala, Pangasinan to New York.
        </p>
      </div>

      <div className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-3">
        {films.map((film) => (
          <article
            key={film.id}
            onClick={() => setActiveFilm(film)}
            className="group cursor-pointer border border-[#161412]/12 bg-[#F3EFEA] transition-colors hover:border-[#7D633A]"
          >
            <div className="relative aspect-[16/10] overflow-hidden bg-[#161412]">
              <img
                src={film.posterImage}
                alt={film.title}
                className="h-full w-full object-cover object-top opacity-90 transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 flex items-center justify-center bg-[#161412]/30">
                <span className="flex h-12 w-12 items-center justify-center rounded-full border border-[#FAF8F5]/85 bg-[#161412]/50 text-xs text-[#FAF8F5] backdrop-blur-xs transition-transform group-hover:scale-110">
                  ▶
                </span>
              </div>
              <span className="absolute bottom-3 right-3 bg-[#161412]/80 px-2.5 py-1 text-[10px] tracking-[0.18em] text-[#FAF8F5]">
                {film.duration}
              </span>
            </div>
            <div className="p-6">
              <p className="text-[10px] font-medium uppercase tracking-[0.22em] text-[#7D633A]">
                {film.chapter}
              </p>
              <h2 className="mt-1.5 font-editorial text-2xl text-[#161412]">
                {film.title}
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-[#4A443E]">
                {film.synopsis}
              </p>
              <p className="mt-4 text-[11px] uppercase tracking-[0.18em] text-[#161412]/80">
                {film.location}
              </p>
            </div>
          </article>
        ))}
      </div>

      {/* Cinema Monograph Modal */}
      {activeFilm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#161412]/75 p-4 backdrop-blur-xs sm:p-8"
          onClick={() => setActiveFilm(null)}
        >
          <div
            className="relative w-full max-w-4xl border border-[#161412]/20 bg-[#FAF8F5] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4 border-b border-[#161412]/10 px-4 py-3 sm:px-6 sm:py-4">
              <div className="min-w-0">
                <p className="text-[10px] uppercase tracking-[0.24em] text-[#7D633A]">
                  {activeFilm.chapter}
                </p>
                <h3 className="truncate font-editorial text-xl text-[#161412] sm:text-2xl">
                  {activeFilm.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveFilm(null)}
                className="text-[11px] uppercase tracking-[0.22em] text-[#4A443E] hover:text-[#161412]"
              >
                Close ✕
              </button>
            </div>

            <div className="relative aspect-video w-full bg-[#161412]">
              {embed ? (
                embed.type === "iframe" ? (
                  <iframe
                    src={embed.src}
                    title={activeFilm.title}
                    className="h-full w-full"
                    allow="autoplay; fullscreen; picture-in-picture"
                    allowFullScreen
                  />
                ) : (
                  <video
                    src={embed.src}
                    poster={activeFilm.posterImage}
                    controls
                    autoPlay
                    playsInline
                    className="h-full w-full object-contain"
                  />
                )
              ) : (
                <div className="relative flex h-full w-full items-center justify-center">
                  <img
                    src={activeFilm.posterImage}
                    alt={activeFilm.title}
                    className="h-full w-full object-cover opacity-45"
                  />
                  <div className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center text-[#FAF8F5]">
                    <p className="text-[11px] uppercase tracking-[0.28em] text-[#EDE6DC]">
                      Atelier Monograph
                    </p>
                    <p className="mt-2 font-editorial text-3xl">
                      Private Screening Upon Request
                    </p>
                    <p className="mt-2 max-w-md text-xs text-[#FAF8F5]/90">
                      This runway monograph is currently being prepared for
                      public digital release.{" "}
                      <Link
                        to="/book-an-appointment"
                        onClick={() => setActiveFilm(null)}
                        className="underline underline-offset-4"
                      >
                        Request a private atelier preview
                      </Link>
                      .
                    </p>
                  </div>
                </div>
              )}
            </div>

            <div className="px-6 py-5 text-xs text-[#4A443E]">
              {activeFilm.synopsis}
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
