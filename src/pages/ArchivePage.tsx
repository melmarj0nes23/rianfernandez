import React, { useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { MILESTONES, getCreationSlug } from "@/data/collections";
import { useAtelier } from "@/context/AtelierContext";

export default function ArchivePage() {
  const { slug } = useParams<{ slug?: string }>();
  const navigate = useNavigate();
  const { creations, setActiveCreation } = useAtelier();
  const archivalPieces = creations.filter((c) => c.seasonYear !== "2026–2027");

  useEffect(() => {
    if (!slug) return;
    const match = creations.find((c) => getCreationSlug(c) === slug);
    if (match) setActiveCreation(match);
  }, [slug, creations, setActiveCreation]);

  return (
    <main className="mx-auto max-w-7xl px-6 pt-8 pb-16 lg:px-12 lg:pt-12 lg:pb-20">
      <div className="grid grid-cols-1 items-center gap-14 border-b border-[#161412]/10 pb-16 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <p className="text-[10px] uppercase tracking-[0.32em] text-[#A6895B]">
            Global Milestones &amp; One-of-One Pieces
          </p>
          <h1 className="mt-3 font-editorial text-5xl font-normal text-[#161412] sm:text-6xl">
            The Crown &amp; Couture Archive
          </h1>
          <p className="mt-4 max-w-xl text-sm leading-relaxed text-[#6E675F]">
            Documenting championship eveningwear created for the Miss Universe
            stage, international fashion weeks, and historic private
            commissions.
          </p>

          <div className="mt-10 divide-y divide-[#161412]/10 border-y border-[#161412]/10">
            {MILESTONES.map((m) => (
              <div
                key={m.title}
                className="grid grid-cols-1 gap-3 py-6 sm:grid-cols-12"
              >
                <div className="sm:col-span-3">
                  <span className="font-editorial text-2xl text-[#A6895B]">
                    {m.year}
                  </span>
                  <p className="mt-0.5 text-[10px] uppercase tracking-[0.18em] text-[#6E675F]">
                    {m.location}
                  </p>
                </div>
                <div className="sm:col-span-9">
                  <h2 className="font-editorial text-xl text-[#161412]">
                    {m.title}
                  </h2>
                  <p className="text-[11px] uppercase tracking-[0.16em] text-[#6E675F]">
                    {m.subtitle}
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-[#161412]/80">
                    {m.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="aspect-[3/4] overflow-hidden bg-[#161412]">
            <img
              src="/images/pageant-crown.jpg"
              alt="Midnight Sovereign Crown Archive"
              className="h-full w-full object-cover object-top"
            />
          </div>
        </div>
      </div>

      {/* Archival Creations */}
      <div className="pt-16">
        <h2 className="font-editorial text-3xl text-[#161412]">
          Archival Creations (2022–2025)
        </h2>
        <div className="mt-8 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {archivalPieces.map((item) => (
            <article
              key={item.id}
              onClick={() => navigate(`/couture-archive/${getCreationSlug(item)}`)}
              className="group cursor-pointer"
            >
              <div className="aspect-[3/4] overflow-hidden bg-[#F3EFEA]">
                <img
                  src={item.image}
                  alt={item.title}
                  className={`h-full w-full object-cover transition-transform duration-700 group-hover:scale-105 ${
                    item.imagePosition || "object-center"
                  }`}
                />
              </div>
              <p className="mt-4 text-[9px] uppercase tracking-[0.24em] text-[#A6895B]">
                {item.seasonYear}
              </p>
              <h3 className="mt-1 font-editorial text-2xl text-[#161412]">
                {item.title}
              </h3>
              <p className="mt-1 text-xs text-[#6E675F]">{item.subtitle}</p>
            </article>
          ))}
        </div>
      </div>
    </main>
  );
}
