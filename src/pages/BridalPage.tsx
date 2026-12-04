import React, { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { SilhouetteCut, getCreationCut, getCreationSlug } from "@/data/collections";
import { useAtelier } from "@/context/AtelierContext";
import CollectionPage from "@/pages/CollectionPage";

const BRIDAL_SECTIONS: {
  cut: SilhouetteCut;
  id: string;
  label: string;
  fallbacks: string[];
}[] = [
  {
    cut: "Ballgown",
    id: "cut-ballgown",
    label: "Ballgown",
    fallbacks: [
      "/images/bridal-editorial.jpg",
      "/images/hero-couture.jpg",
      "/images/pageant-crown.jpg",
      "/images/bridal-editorial.jpg",
    ],
  },
  {
    cut: "Trumpet",
    id: "cut-trumpet",
    label: "Trumpet",
    fallbacks: [
      "/images/hero-couture.jpg",
      "/images/bridal-editorial.jpg",
      "/images/pageant-crown.jpg",
      "/images/hero-couture.jpg",
    ],
  },
  {
    cut: "A-Line",
    id: "cut-a-line",
    label: "A-Line",
    fallbacks: [
      "/images/bridal-editorial.jpg",
      "/images/pageant-crown.jpg",
      "/images/hero-couture.jpg",
      "/images/bridal-editorial.jpg",
    ],
  },
  {
    cut: "Column",
    id: "cut-column",
    label: "Column",
    fallbacks: [
      "/images/pageant-crown.jpg",
      "/images/hero-couture.jpg",
      "/images/bridal-editorial.jpg",
      "/images/pageant-crown.jpg",
    ],
  },
];

export default function BridalPage() {
  const [searchParams] = useSearchParams();
  const activeCutParam = searchParams.get("cut");
  const showAllParam = searchParams.get("all");
  const { creations, bridalConfig } = useAtelier();
  const [subheaderPinned, setSubheaderPinned] = useState(false);

  useEffect(() => {
    if (activeCutParam || showAllParam) {
      setSubheaderPinned(false);
      return;
    }
    const heroEl = document.getElementById("bridal-hero");
    if (!heroEl) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setSubheaderPinned(!entry.isIntersecting);
      },
      { threshold: 0, rootMargin: "-80px 0px 0px 0px" }
    );

    observer.observe(heroEl);
    return () => observer.disconnect();
  }, [activeCutParam, showAllParam]);

  if (activeCutParam || showAllParam) {
    return (
      <CollectionPage
        line="bridal"
        basePath="/bridal"
        eyebrow="Bridal Couture & Made-to-Measure"
        title="Bridal Couture"
        description="Ethereal ballgowns, sculpted trumpet silhouettes, and cathedral-veil creations tailored through private atelier consultations."
      />
    );
  }

  const bridalCreations = creations.filter((c) => c.line === "bridal");

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <main className="bg-[#FFFFFF] text-[#161412]">
      {/* 1. FULL-BLEED BRIDAL HERO */}
      <section
        id="bridal-hero"
        className="relative flex h-[calc(100svh-4rem)] min-h-[520px] items-end justify-center overflow-hidden bg-[#F6F5F3] sm:h-[calc(100svh-5rem)]"
      >
        <img
          src={bridalConfig.heroImage || "/images/bridal-editorial.jpg"}
          alt="Rian Fernandez Bridal Couture"
          fetchPriority="high"
          decoding="sync"
          className="absolute inset-0 h-full w-full object-cover object-top"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#161412]/75 via-[#161412]/25 to-transparent" />

        <div className="relative z-10 px-6 pb-14 text-center sm:pb-16">
          <p className="text-[10px] font-medium uppercase tracking-[0.34em] text-[#FFFFFF]/90">
            {bridalConfig.eyebrow}
          </p>
          <h1 className="mt-2 font-editorial text-5xl font-light text-[#FFFFFF] sm:text-6xl lg:text-7xl">
            {bridalConfig.title}
          </h1>
          <p className="mx-auto mt-3 max-w-md font-editorial text-lg italic text-[#FFFFFF]/95">
            {bridalConfig.subtitle}
          </p>
          <button
            type="button"
            onClick={() => scrollToSection("cut-ballgown")}
            className="mt-6 inline-block border-b border-[#FFFFFF] pb-1 text-[11px] uppercase tracking-[0.26em] text-[#FFFFFF] transition-colors hover:border-[#EDE6DC] hover:text-[#EDE6DC]"
          >
            View the Looks
          </button>
        </div>
      </section>

      {/* 2. DESKTOP-ONLY SILHOUETTE JUMP BAR (hidden on mobile) */}
      <div className="hidden h-[52px] md:block">
        <nav
          aria-label="Bridal silhouettes"
          className={`border-b border-[#161412]/10 bg-[#FFFFFF] [transform:translate3d(0,0,0)] ${
            subheaderPinned
              ? "fixed inset-x-0 top-20 z-30"
              : "relative z-30"
          }`}
        >
          <div className="flex items-center justify-center gap-12 px-4 py-4">
            {BRIDAL_SECTIONS.map((sec) => (
              <button
                key={sec.id}
                type="button"
                onClick={() => scrollToSection(sec.id)}
                className="text-[11px] uppercase tracking-[0.24em] text-[#4A443E] transition-colors hover:text-[#161412]"
              >
                {sec.label}
              </button>
            ))}
          </div>
        </nav>
      </div>

      {/* 3. EDGE-TO-EDGE 4-COLUMN LOOKBOOK BANDS */}
      <div className="divide-y divide-[#161412]/8">
        {BRIDAL_SECTIONS.map((sec) => {
          const cutMatches = bridalCreations.filter(
            (c) => getCreationCut(c) === sec.cut
          );
          const cards = [0, 1, 2, 3].map((idx) => {
            const match = cutMatches[idx];
            if (match) {
              return {
                key: match.id,
                image: match.image,
                alt: match.title,
                to: `/bridal/${getCreationSlug(match)}`,
                pos: match.imagePosition || "object-top",
              };
            }
            return {
              key: `${sec.id}-fallback-${idx}`,
              image:
                bridalConfig.cutImages?.[sec.cut]?.[idx] || sec.fallbacks[idx],
              alt: `${sec.label} Bridal Look ${idx + 1}`,
              to: `/bridal?cut=${encodeURIComponent(sec.cut)}`,
              pos: "object-top",
            };
          });

          return (
            <section
              key={sec.id}
              id={sec.id}
              className="scroll-mt-32 pt-14 pb-16 sm:pt-16 sm:pb-20"
            >
              <h2 className="mb-8 text-center font-editorial text-4xl font-normal text-[#161412] sm:text-5xl">
                {sec.label}
              </h2>

              <div className="grid grid-cols-2 gap-1 sm:grid-cols-4">
                {cards.map((card) => (
                  <Link
                    key={card.key}
                    to={card.to}
                    className="group relative aspect-[2/3] overflow-hidden bg-[#F6F5F3]"
                  >
                    <img
                      src={card.image}
                      alt={card.alt}
                      loading="lazy"
                      decoding="async"
                      className={`h-full w-full object-cover transition-transform duration-700 group-hover:scale-105 ${card.pos}`}
                    />
                  </Link>
                ))}
              </div>

              <div className="mt-8 text-center">
                <Link
                  to={`/bridal?cut=${encodeURIComponent(sec.cut)}`}
                  className="inline-block border-b border-[#161412] pb-1 text-[10px] uppercase tracking-[0.26em] text-[#161412] transition-colors hover:border-[#7D633A] hover:text-[#7D633A]"
                >
                  {cutMatches.length > 0
                    ? `View All ${cutMatches.length} ${sec.label} ${
                        cutMatches.length === 1 ? "Look" : "Looks"
                      }`
                    : `Explore ${sec.label} Looks`}
                </Link>
              </div>
            </section>
          );
        })}
      </div>

      {/* 4. BOTTOM BESPOKE BRIDAL APPOINTMENT BAND */}
      <section className="border-t border-[#161412]/10 bg-[#F6F5F3] px-6 py-20 text-center lg:py-24">
        <p className="text-[10px] font-medium uppercase tracking-[0.3em] text-[#7D633A]">
          {bridalConfig.bottomEyebrow}
        </p>
        <h2 className="mt-3 font-editorial text-4xl font-normal text-[#161412] sm:text-5xl">
          {bridalConfig.bottomTitle}
        </h2>
        <p className="mx-auto mt-4 max-w-lg text-sm leading-relaxed text-[#4A443E]">
          {bridalConfig.bottomBody}
        </p>
        <Link
          to="/book-an-appointment"
          className="mt-8 inline-block border-b border-[#161412] pb-1 text-[11px] uppercase tracking-[0.26em] text-[#161412] transition-colors hover:border-[#7D633A] hover:text-[#7D633A]"
        >
          Book a Bridal Appointment
        </Link>
      </section>
    </main>
  );
}
