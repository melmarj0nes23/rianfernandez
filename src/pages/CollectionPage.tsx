import React, { useMemo, useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  LineCategory,
  SilhouetteMood,
  SilhouetteCut,
  formatPrice,
  getCreationSlug,
  getCreationCut,
} from "@/data/collections";
import { useAtelier } from "@/context/AtelierContext";

interface CollectionPageProps {
  line: LineCategory;
  basePath: string;
  eyebrow: string;
  title: string;
  description: string;
}

export default function CollectionPage({
  line,
  basePath,
  eyebrow,
  title,
  description,
}: CollectionPageProps) {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const initialCut = searchParams.get("cut") as SilhouetteCut | null;

  const { currency, creations, fittingItems, toggleFitting } = useAtelier();
  const [moodFilter, setMoodFilter] = useState<"all" | SilhouetteMood>("all");
  const [silhouetteCut, setSilhouetteCut] = useState<"all" | SilhouetteCut>(
    initialCut || "all"
  );

  useEffect(() => {
    setMoodFilter("all");
    setSilhouetteCut(initialCut || "all");
  }, [line, initialCut]);

  const items = useMemo(() => {
    return creations.filter((c) => {
      if (c.line !== line) return false;
      if (moodFilter !== "all" && c.mood !== moodFilter) return false;
      if (silhouetteCut !== "all" && getCreationCut(c) !== silhouetteCut)
        return false;
      return true;
    });
  }, [creations, line, moodFilter, silhouetteCut]);

  return (
    <main className="w-full px-5 pt-8 pb-16 sm:px-8 lg:px-12 lg:pt-12 lg:pb-20">
      <div className="border-b border-[#161412]/10 pb-10">
        <p className="text-[11px] font-medium uppercase tracking-[0.3em] text-[#7D633A]">
          {eyebrow}
        </p>
        <h1 className="mt-3 font-editorial text-5xl font-normal text-[#161412] sm:text-6xl">
          {title}
        </h1>
        <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[#4A443E]">
          {description}
        </p>
      </div>

      {/* Filters: compact 2-column dropdowns on mobile, editorial pills on sm:+ */}
      <div className="mt-6 sm:mt-8">
        <div className="grid grid-cols-2 gap-3 sm:hidden">
          <div>
            <label
              htmlFor="collection-mood-select"
              className="block text-[9px] uppercase tracking-[0.22em] text-[#7D633A]"
            >
              Silhouette
            </label>
            <select
              id="collection-mood-select"
              value={moodFilter}
              onChange={(e) =>
                setMoodFilter(e.target.value as "all" | SilhouetteMood)
              }
              className="mt-1.5 w-full border border-[#161412]/25 bg-[#F3EFEA] px-3 py-2.5 text-[11px] uppercase tracking-[0.16em] text-[#161412] outline-none focus:border-[#7D633A]"
            >
              <option value="all">All Moods</option>
              <option value="Architectural">Architectural</option>
              <option value="Romantic">Romantic</option>
              <option value="Beaded">Beaded</option>
              <option value="Minimalist">Minimalist</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="collection-cut-select"
              className="block text-[9px] uppercase tracking-[0.22em] text-[#7D633A]"
            >
              Silhouette Cut
            </label>
            <select
              id="collection-cut-select"
              value={silhouetteCut}
              onChange={(e) =>
                setSilhouetteCut(e.target.value as "all" | SilhouetteCut)
              }
              className="mt-1.5 w-full border border-[#161412]/25 bg-[#F3EFEA] px-3 py-2.5 text-[11px] uppercase tracking-[0.16em] text-[#161412] outline-none focus:border-[#7D633A]"
            >
              <option value="all">All Cuts</option>
              <option value="Ballgown">Ballgown</option>
              <option value="Trumpet">Trumpet</option>
              <option value="A-Line">A-Line</option>
              <option value="Column">Column</option>
            </select>
          </div>
        </div>

        <div className="hidden flex-wrap items-center justify-between gap-4 sm:flex">
          <div className="flex flex-wrap items-center gap-3">
            <span className="mr-1 text-[11px] uppercase tracking-[0.2em] text-[#4A443E]">
              Silhouette:
            </span>
            {(["all", "Architectural", "Romantic", "Beaded", "Minimalist"] as const).map(
              (m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMoodFilter(m)}
                  className={`min-h-[40px] px-2.5 py-2 text-xs tracking-[0.14em] transition-colors ${
                    moodFilter === m
                      ? "font-medium text-[#161412] underline decoration-[#7D633A] underline-offset-8"
                      : "text-[#4A443E] hover:text-[#161412]"
                  }`}
                >
                  {m === "all" ? "All" : m}
                </button>
              )
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="mr-1 text-[11px] uppercase tracking-[0.2em] text-[#4A443E]">
              Silhouette Cut:
            </span>
            {(["all", "Ballgown", "Trumpet", "A-Line", "Column"] as const).map(
              (cut) => (
                <button
                  key={cut}
                  type="button"
                  onClick={() => setSilhouetteCut(cut)}
                  className={`min-h-[40px] border px-3.5 py-2 text-[10px] uppercase tracking-[0.2em] transition-colors ${
                    silhouetteCut === cut
                      ? "border-[#161412] bg-[#161412] text-[#FAF8F5]"
                      : "border-[#161412]/25 text-[#4A443E] hover:border-[#161412]"
                  }`}
                >
                  {cut === "all" ? "All Cuts" : cut}
                </button>
              )
            )}
          </div>
        </div>
      </div>

      {/* Grid or Empty State */}
      {items.length === 0 ? (
        <div className="mt-16 border border-[#161412]/10 bg-[#F3EFEA] px-6 py-16 text-center">
          <p className="font-editorial text-3xl italic text-[#161412]">
            No creations currently match this silhouette.
          </p>
          <p className="mt-2 text-xs text-[#4A443E]">
            Reset your filters to view the full {title} collection, or request a
            bespoke commission.
          </p>
          <button
            type="button"
            onClick={() => {
              setMoodFilter("all");
              setSilhouetteCut("all");
            }}
            className="mt-6 bg-[#161412] px-6 py-3 text-[11px] uppercase tracking-[0.22em] text-[#FAF8F5] hover:bg-[#7D633A]"
          >
            View All {title}
          </button>
        </div>
      ) : (
        <div
          className={`mt-12 grid grid-cols-1 gap-x-8 gap-y-14 sm:grid-cols-2 ${
            items.length === 2 ? "lg:grid-cols-2" : "lg:grid-cols-3"
          }`}
        >
        {items.map((item) => (
          <article
            key={item.id}
            onClick={() => navigate(`${basePath}/${getCreationSlug(item)}`)}
            className="group cursor-pointer"
          >
            <div className="relative aspect-[3/4] overflow-hidden bg-[#F3EFEA]">
              <img
                src={item.image}
                alt={item.title}
                className={`h-full w-full object-cover transition-transform duration-700 group-hover:scale-105 ${
                  item.imagePosition || "object-center"
                }`}
              />
              {(item.sideImage || item.backImage) && (
                <img
                  src={item.sideImage || item.backImage}
                  alt={`${item.title} alternate angle`}
                  className="absolute inset-0 h-full w-full object-cover object-top opacity-0 transition-opacity duration-500 group-hover:opacity-100"
                />
              )}
              {item.featuredBadge && (
                <span className="absolute left-4 top-4 bg-[#FAF8F5] px-3 py-1 text-[10px] font-medium uppercase tracking-[0.2em] text-[#161412]">
                  {item.featuredBadge}
                </span>
              )}
              {line !== "rtw" && (
                <button
                  type="button"
                  aria-label={
                    fittingItems.some((f) => f.id === item.id)
                      ? "Remove from Fitting Selection"
                      : "Save to Fitting Selection"
                  }
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleFitting(item);
                  }}
                  className="absolute right-3 top-3 flex h-10 w-10 items-center justify-center bg-[#FAF8F5]/92 text-sm text-[#161412] transition-colors hover:bg-[#161412] hover:text-[#FAF8F5]"
                >
                  {fittingItems.some((f) => f.id === item.id) ? "♥" : "♡"}
                </button>
              )}
            </div>

            <div className="mt-4 flex items-baseline justify-between gap-4">
              <div>
                <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#7D633A]">
                  {item.seasonYear}
                </p>
                <h2 className="mt-1 font-editorial text-2xl text-[#161412]">
                  {item.title}
                </h2>
              </div>
              <span className="shrink-0 text-xs font-medium text-[#4A443E]">
                {item.priceUSD && item.priceUSD > 0
                  ? formatPrice(item.priceUSD, currency)
                  : "By Inquiry"}
              </span>
            </div>
            <p className="mt-1 text-xs text-[#4A443E]">{item.subtitle}</p>
          </article>
        ))}
        </div>
      )}
    </main>
  );
}
