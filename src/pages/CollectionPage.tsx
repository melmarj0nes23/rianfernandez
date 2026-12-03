import React, { useMemo, useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import {
  LineCategory,
  SilhouetteMood,
  BridalCut,
  formatPrice,
} from "@/data/collections";
import { useAtelier } from "@/context/AtelierContext";

interface CollectionPageProps {
  line: LineCategory;
  eyebrow: string;
  title: string;
  description: string;
}

export default function CollectionPage({
  line,
  eyebrow,
  title,
  description,
}: CollectionPageProps) {
  const [searchParams] = useSearchParams();
  const initialCut = searchParams.get("cut") as BridalCut | null;

  const { currency, creations, setActiveCreation } = useAtelier();
  const [moodFilter, setMoodFilter] = useState<"all" | SilhouetteMood>("all");
  const [bridalCut, setBridalCut] = useState<"all" | BridalCut>(
    initialCut || "all"
  );

  useEffect(() => {
    setMoodFilter("all");
    setBridalCut(initialCut || "all");
  }, [line, initialCut]);

  const items = useMemo(() => {
    return creations.filter((c) => {
      if (c.line !== line) return false;
      if (moodFilter !== "all" && c.mood !== moodFilter) return false;
      if (line === "bridal" && bridalCut !== "all" && c.bridalCut !== bridalCut)
        return false;
      return true;
    });
  }, [creations, line, moodFilter, bridalCut]);

  return (
    <main className="mx-auto max-w-7xl px-6 py-16 lg:px-12 lg:py-24">
      <div className="border-b border-[#161412]/10 pb-10">
        <p className="text-[10px] uppercase tracking-[0.32em] text-[#A6895B]">
          {eyebrow}
        </p>
        <h1 className="mt-3 font-editorial text-5xl font-normal text-[#161412] sm:text-6xl">
          {title}
        </h1>
        <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[#6E675F]">
          {description}
        </p>
      </div>

      {/* Filters */}
      <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-4">
          <span className="text-[10px] uppercase tracking-[0.22em] text-[#6E675F]">
            Silhouette:
          </span>
          {(["all", "Architectural", "Romantic", "Beaded", "Minimalist"] as const).map(
            (m) => (
              <button
                key={m}
                type="button"
                onClick={() => setMoodFilter(m)}
                className={`text-[11px] tracking-[0.14em] transition-colors ${
                  moodFilter === m
                    ? "font-medium text-[#161412] underline decoration-[#A6895B] underline-offset-8"
                    : "text-[#6E675F] hover:text-[#161412]"
                }`}
              >
                {m === "all" ? "All" : m}
              </button>
            )
          )}
        </div>

        {line === "bridal" && (
          <div className="flex flex-wrap items-center gap-2">
            {(["all", "Ballgown", "Trumpet", "A-Line", "Column"] as const).map(
              (cut) => (
                <button
                  key={cut}
                  type="button"
                  onClick={() => setBridalCut(cut)}
                  className={`border px-3.5 py-1.5 text-[10px] uppercase tracking-[0.2em] transition-colors ${
                    bridalCut === cut
                      ? "border-[#161412] bg-[#161412] text-[#FAF8F5]"
                      : "border-[#161412]/20 text-[#6E675F] hover:border-[#161412]"
                  }`}
                >
                  {cut === "all" ? "All Cuts" : cut}
                </button>
              )
            )}
          </div>
        )}
      </div>

      {/* Grid */}
      <div className="mt-12 grid grid-cols-1 gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => (
          <article
            key={item.id}
            onClick={() => setActiveCreation(item)}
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
              {item.featuredBadge && (
                <span className="absolute left-4 top-4 bg-[#FAF8F5]/92 px-3 py-1 text-[9px] uppercase tracking-[0.22em] text-[#161412]">
                  {item.featuredBadge}
                </span>
              )}
            </div>

            <div className="mt-4 flex items-baseline justify-between gap-4">
              <div>
                <p className="text-[9px] uppercase tracking-[0.24em] text-[#A6895B]">
                  {item.seasonYear}
                </p>
                <h2 className="mt-1 font-editorial text-2xl text-[#161412]">
                  {item.title}
                </h2>
              </div>
              <span className="shrink-0 text-xs text-[#6E675F]">
                {item.line === "rtw" && item.priceUSD
                  ? formatPrice(item.priceUSD, currency)
                  : "By Inquiry"}
              </span>
            </div>
            <p className="mt-1 text-xs text-[#6E675F]">{item.subtitle}</p>
          </article>
        ))}
      </div>
    </main>
  );
}
