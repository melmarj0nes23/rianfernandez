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
    <main className="w-full px-2 pt-6 pb-16 sm:px-4 lg:pt-8 lg:pb-24">
      {/* Minimal Centered Editorial Title */}
      <div className="px-4 text-center">
        <h1 className="font-editorial text-3xl font-normal text-[#161412] sm:text-4xl">
          {title}
        </h1>
      </div>

      {/* Single Clean Filter Bar: 2-col dropdowns on mobile, centered tabs + Cut select on sm:+ */}
      <div className="mt-6 border-b border-[#161412]/10 px-2 pb-4 sm:mt-7 sm:px-4">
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
              className="mt-1.5 w-full border border-[#161412]/25 bg-[#F6F5F3] px-3 py-2 text-[11px] uppercase tracking-[0.16em] text-[#161412] outline-none focus:border-[#7D633A]"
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
              className="mt-1.5 w-full border border-[#161412]/25 bg-[#F6F5F3] px-3 py-2 text-[11px] uppercase tracking-[0.16em] text-[#161412] outline-none focus:border-[#7D633A]"
            >
              <option value="all">All Cuts</option>
              <option value="Ballgown">Ballgown</option>
              <option value="Trumpet">Trumpet</option>
              <option value="A-Line">A-Line</option>
              <option value="Column">Column</option>
            </select>
          </div>
        </div>

        <div className="hidden items-center justify-between gap-4 sm:flex">
          <div className="w-36" />

          <div className="flex flex-wrap items-center justify-center gap-6 lg:gap-9">
            {(["all", "Architectural", "Romantic", "Beaded", "Minimalist"] as const).map(
              (m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMoodFilter(m)}
                  className={`py-1.5 text-sm tracking-[0.06em] transition-colors ${
                    moodFilter === m
                      ? "font-medium text-[#161412] underline decoration-[#161412] underline-offset-8"
                      : "text-[#6E675F] hover:text-[#161412]"
                  }`}
                >
                  {m === "all" ? "All" : m}
                </button>
              )
            )}
          </div>

          <div className="flex items-center justify-end gap-4 text-xs text-[#4A443E]">
            <select
              aria-label="Filter by Silhouette Cut"
              value={silhouetteCut}
              onChange={(e) =>
                setSilhouetteCut(e.target.value as "all" | SilhouetteCut)
              }
              className="border-b border-[#161412]/30 bg-transparent py-1 text-xs text-[#161412] outline-none focus:border-[#7D633A]"
            >
              <option value="all">All Cuts</option>
              <option value="Ballgown">Ballgown</option>
              <option value="Trumpet">Trumpet</option>
              <option value="A-Line">A-Line</option>
              <option value="Column">Column</option>
            </select>
            <span className="text-[#6E675F]">
              {items.length} {items.length === 1 ? "Piece" : "Pieces"}
            </span>
          </div>
        </div>
      </div>

      {/* Grid or Empty State */}
      {items.length === 0 ? (
        <div className="mx-auto mt-16 max-w-2xl border border-[#161412]/10 bg-[#F6F5F3] px-6 py-16 text-center">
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
            className="mt-6 bg-[#161412] px-6 py-3 text-[11px] uppercase tracking-[0.22em] text-[#FFFFFF] hover:bg-[#7D633A]"
          >
            View All {title}
          </button>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-2 gap-x-1.5 gap-y-10 sm:gap-x-2 lg:grid-cols-4">
          {items.map((item) => (
            <article
              key={item.id}
              onClick={() => navigate(`${basePath}/${getCreationSlug(item)}`)}
              className="group cursor-pointer text-center"
            >
              <div className="relative aspect-[2/3] overflow-hidden bg-[#F6F5F3]">
                <img
                  src={item.image}
                  alt={item.title}
                  loading="lazy"
                  decoding="async"
                  className={`h-full w-full object-cover transition-transform duration-700 group-hover:scale-105 ${
                    item.imagePosition || "object-center"
                  }`}
                />
                {(item.sideImage || item.backImage) && (
                  <img
                    src={item.sideImage || item.backImage}
                    alt={`${item.title} alternate angle`}
                    loading="lazy"
                    decoding="async"
                    className="absolute inset-0 h-full w-full object-cover object-top opacity-0 transition-opacity duration-500 group-hover:opacity-100"
                  />
                )}
              </div>

              <div className="px-2 pt-3.5">
                <h2 className="font-editorial text-lg leading-snug text-[#161412] sm:text-xl">
                  {item.title}
                </h2>
                <div className="mt-1 inline-flex items-center justify-center gap-2">
                  <span className="text-[11px] uppercase tracking-[0.12em] text-[#4A443E]">
                    {item.priceUSD && item.priceUSD > 0
                      ? formatPrice(item.priceUSD, currency)
                      : "By Private Inquiry"}
                  </span>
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
                    className="flex h-6 w-6 items-center justify-center text-xs text-[#4A443E] transition-colors hover:text-[#7D633A]"
                  >
                    {fittingItems.some((f) => f.id === item.id) ? "♥" : "♡"}
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}
