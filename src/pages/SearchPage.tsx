import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useAtelier } from "@/context/AtelierContext";
import { formatPrice, getCreationSlug, getCreationCut } from "@/data/collections";

export default function SearchPage() {
  const { creations, films, currency } = useAtelier();
  const [query, setQuery] = useState("");

  const q = query.trim().toLowerCase();

  const matchingCreations = useMemo(() => {
    if (!q) return creations;
    return creations.filter((c) =>
      [
        c.title,
        c.collection,
        c.subtitle,
        c.mood,
        getCreationCut(c) || "",
        c.fabrication,
        c.line,
      ]
        .join(" ")
        .toLowerCase()
        .includes(q)
    );
  }, [creations, q]);

  const matchingFilms = useMemo(() => {
    if (!q) return [];
    return films.filter((f) =>
      [f.title, f.chapter, f.synopsis, f.location]
        .join(" ")
        .toLowerCase()
        .includes(q)
    );
  }, [films, q]);

  const getPathForLine = (line: string) =>
    line === "couture"
      ? "/haute-couture"
      : line === "bridal"
      ? "/bridal"
      : line === "archive"
      ? "/atelier-archive"
      : "/ready-to-wear";

  return (
    <main className="mx-auto max-w-7xl px-6 pt-8 pb-16 lg:px-12 lg:pt-12 lg:pb-20">
      <div className="border-b border-[#161412]/12 pb-8">
        <p className="text-[11px] font-medium uppercase tracking-[0.3em] text-[#7D633A]">
          Search the Atelier
        </p>
        <h1 className="mt-2 font-editorial text-4xl font-normal text-[#161412] sm:text-5xl">
          Discover Creations
        </h1>
        <div className="mt-6 flex items-center gap-3 border-b border-[#161412]/35 pb-2">
          <input
            type="search"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by gown title, silhouette, crystal, bridal, or silk..."
            className="w-full bg-transparent text-base text-[#161412] outline-none placeholder:text-[#4A443E]/70"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              className="shrink-0 text-xs uppercase tracking-[0.2em] text-[#4A443E] hover:text-[#161412]"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {matchingCreations.length === 0 && matchingFilms.length === 0 ? (
        <div className="py-20 text-center">
          <p className="font-editorial text-2xl italic text-[#4A443E]">
            No creations or monographs match &ldquo;{query}&rdquo;.
          </p>
          <button
            type="button"
            onClick={() => setQuery("")}
            className="mt-5 border-b border-[#161412] pb-1 text-xs uppercase tracking-[0.24em] text-[#161412] hover:text-[#7D633A]"
          >
            View All Creations
          </button>
        </div>
      ) : (
        <div className="mt-12 space-y-14">
          {matchingCreations.length > 0 && (
            <div className="grid grid-cols-1 gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
              {matchingCreations.map((item) => (
                <Link
                  key={item.id}
                  to={`${getPathForLine(item.line)}/${getCreationSlug(item)}`}
                  className="group block"
                >
                  <div className="aspect-[3/4] overflow-hidden bg-[#F6F5F3]">
                    <img
                      src={item.image}
                      alt={item.title}
                      className={`h-full w-full object-cover transition-transform duration-700 group-hover:scale-105 ${
                        item.imagePosition || "object-center"
                      }`}
                    />
                  </div>
                  <div className="mt-4 flex items-baseline justify-between gap-4">
                    <div>
                      <p className="text-[11px] uppercase tracking-[0.2em] text-[#7D633A]">
                        {item.line}
                      </p>
                      <h2 className="mt-1 font-editorial text-2xl text-[#161412]">
                        {item.title}
                      </h2>
                    </div>
                    <span className="text-xs text-[#4A443E]">
                      {item.priceUSD && item.priceUSD > 0
                        ? formatPrice(item.priceUSD, currency)
                        : "By Inquiry"}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-[#4A443E]">{item.subtitle}</p>
                </Link>
              ))}
            </div>
          )}

          {matchingFilms.length > 0 && (
            <div className="border-t border-[#161412]/10 pt-10">
              <h2 className="font-editorial text-2xl text-[#161412]">
                Atelier Films ({matchingFilms.length})
              </h2>
              <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-3">
                {matchingFilms.map((f) => (
                  <Link
                    key={f.id}
                    to="/films"
                    className="border border-[#161412]/12 bg-[#F6F5F3] p-5 hover:border-[#7D633A]"
                  >
                    <p className="text-[10px] uppercase tracking-[0.2em] text-[#7D633A]">
                      {f.chapter}
                    </p>
                    <h3 className="mt-1 font-editorial text-xl text-[#161412]">
                      {f.title}
                    </h3>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </main>
  );
}
