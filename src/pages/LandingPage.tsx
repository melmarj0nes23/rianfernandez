import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useAtelier } from "@/context/AtelierContext";

type ShowcaseTab = "rtw" | "archive" | "bridal" | "films";

const SHOWCASE_DATA: Record<
  ShowcaseTab,
  {
    ctaLabel: string;
    ctaTo: string;
    cards: { title: string; subtitle: string; image: string; pos?: string; to: string }[];
  }
> = {
  rtw: {
    ctaLabel: "ALL READY-TO-WEAR",
    ctaTo: "/ready-to-wear",
    cards: [
      {
        title: "Evening",
        subtitle: "Sculpted Silk Columns",
        image: "/images/hero-couture.jpg",
        pos: "object-[55%_25%]",
        to: "/ready-to-wear",
      },
      {
        title: "Tailoring",
        subtitle: "Crystal-Lapel Silhouettes",
        image: "/images/pageant-crown.jpg",
        pos: "object-top",
        to: "/ready-to-wear",
      },
      {
        title: "Civil & Reception",
        subtitle: "Pearl-Trimmed Georgette",
        image: "/images/bridal-editorial.jpg",
        pos: "object-top",
        to: "/ready-to-wear",
      },
      {
        title: "Made-to-Measure",
        subtitle: "Bespoke Capsule Sizing",
        image: "/images/hero-couture.jpg",
        pos: "object-center",
        to: "/book-an-appointment",
      },
    ],
  },
  archive: {
    ctaLabel: "ENTER THE ARCHIVE",
    ctaTo: "/couture-archive",
    cards: [
      {
        title: "Miss Universe 2022",
        subtitle: "R’Bonney Gabriel (USA)",
        image: "/images/pageant-crown.jpg",
        pos: "object-top",
        to: "/couture-archive",
      },
      {
        title: "Thep Kinnaree 2024",
        subtitle: "Opal Suchata — Thailand",
        image: "/images/hero-couture.jpg",
        pos: "object-top",
        to: "/couture-archive",
      },
      {
        title: "75th Diamond Edition",
        subtitle: "Official Swimsuit Partner",
        image: "/images/bridal-editorial.jpg",
        pos: "object-center",
        to: "/couture-archive",
      },
      {
        title: "NYFW & Arab FW",
        subtitle: "International Runways",
        image: "/images/hero-couture.jpg",
        pos: "object-center",
        to: "/atelier",
      },
    ],
  },
  bridal: {
    ctaLabel: "ALL BRIDAL GOWNS",
    ctaTo: "/bridal",
    cards: [
      {
        title: "Ballgown",
        subtitle: "Cathedral Silk & Tulle",
        image: "/images/bridal-editorial.jpg",
        pos: "object-top",
        to: "/bridal?cut=Ballgown",
      },
      {
        title: "Trumpet",
        subtitle: "Sculpted Crystal Bodice",
        image: "/images/hero-couture.jpg",
        pos: "object-top",
        to: "/bridal?cut=Trumpet",
      },
      {
        title: "A-Line",
        subtitle: "Botanical Lace & Pearl",
        image: "/images/bridal-editorial.jpg",
        pos: "object-[50%_20%]",
        to: "/bridal?cut=A-Line",
      },
      {
        title: "Column",
        subtitle: "Minimalist Silk Crepe",
        image: "/images/hero-couture.jpg",
        pos: "object-[60%_30%]",
        to: "/bridal?cut=Column",
      },
    ],
  },
  films: {
    ctaLabel: "EXPLORE ATELIER FILMS",
    ctaTo: "/films",
    cards: [
      {
        title: "L’Aurore Sculptée",
        subtitle: "Chapter I · 420 Hours",
        image: "/images/hero-couture.jpg",
        pos: "object-center",
        to: "/films",
      },
      {
        title: "Seraphina Bridal",
        subtitle: "Chapter II · Makati Salon",
        image: "/images/bridal-editorial.jpg",
        pos: "object-top",
        to: "/films",
      },
      {
        title: "The Crown Archive",
        subtitle: "Chapter III · Global Stage",
        image: "/images/pageant-crown.jpg",
        pos: "object-top",
        to: "/films",
      },
      {
        title: "The House · Est. 2012",
        subtitle: "Alcala, Pangasinan",
        image: "/images/hero-couture.jpg",
        pos: "object-top",
        to: "/atelier",
      },
    ],
  },
};

const COUTURE_STRIP_SLICES = [
  { image: "/images/hero-couture.jpg", pos: "object-[30%_20%]", alt: "Couture Slice I" },
  { image: "/images/bridal-editorial.jpg", pos: "object-[50%_15%]", alt: "Couture Slice II" },
  { image: "/images/pageant-crown.jpg", pos: "object-[50%_15%]", alt: "Couture Slice III" },
  { image: "/images/hero-couture.jpg", pos: "object-[45%_35%]", alt: "Couture Slice IV" },
  { image: "/images/bridal-editorial.jpg", pos: "object-[50%_45%]", alt: "Couture Slice V" },
  { image: "/images/pageant-crown.jpg", pos: "object-[50%_45%]", alt: "Couture Slice VI" },
];

export default function LandingPage() {
  const [activeTab, setActiveTab] = useState<ShowcaseTab>("rtw");
  const { landingConfig } = useAtelier();
  const current = SHOWCASE_DATA[activeTab];

  return (
    <main className="bg-[#FAF8F5] text-[#161412]">
      {/* 1. FULL-BLEED CAMPAIGN HERO (Michael Cinco + Paolo Sebastian Restraint) */}
      <section className="relative flex min-h-[74vh] items-end justify-center overflow-hidden bg-[#F3EFEA] sm:min-h-[82vh]">
        <img
          src={landingConfig.heroImage}
          alt="Rian Fernandez Atelier 2026–2027 Haute Couture"
          className="absolute inset-0 h-full w-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#161412]/65 via-[#161412]/10 to-transparent" />

        <div className="relative z-10 pb-14 text-center px-6">
          <p className="text-[10px] uppercase tracking-[0.36em] text-[#EDE6DC]">
            {landingConfig.heroEyebrow}
          </p>
          <h1 className="mt-2 font-editorial text-5xl italic font-normal text-[#FAF8F5] sm:text-6xl">
            {landingConfig.heroTitle}
          </h1>
          <Link
            to="/haute-couture"
            className="mt-5 inline-block border-b border-[#FAF8F5] pb-1 text-[11px] uppercase tracking-[0.28em] text-[#FAF8F5] transition-colors hover:border-[#A6895B] hover:text-[#EDE6DC]"
          >
            {landingConfig.heroCta}
          </Link>
        </div>
      </section>

      {/* 2. TABBED CATEGORY SHOWCASE (Michael Cinco 4-Card Editorial Preview) */}
      <section className="mx-auto max-w-[1440px] px-4 py-14 sm:px-8 lg:py-24">
        <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2.5 border-b border-[#161412]/10 pb-6 sm:gap-12">
          {(
            [
              { id: "rtw", label: "Ready-To-Wear" },
              { id: "archive", label: "Couture Archive" },
              { id: "bridal", label: "Bridal" },
              { id: "films", label: "Atelier Films" },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`font-editorial text-xl transition-colors sm:text-3xl ${
                activeTab === tab.id
                  ? "italic text-[#161412] underline decoration-[#A6895B] underline-offset-8"
                  : "text-[#6E675F]/70 hover:text-[#161412]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {current.cards.map((card, idx) => (
            <Link
              key={card.title}
              to={card.to}
              className="group relative aspect-[2/3] overflow-hidden bg-[#F3EFEA]"
            >
              <img
                src={landingConfig.showcaseImages?.[activeTab]?.[idx] || card.image}
                alt={card.title}
                className={`h-full w-full object-cover transition-transform duration-700 group-hover:scale-105 ${
                  card.pos || "object-center"
                }`}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#161412]/65 via-transparent to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-6 text-center">
                <h3 className="font-editorial text-2xl text-[#FAF8F5]">
                  {card.title}
                </h3>
                <p className="mt-1 text-[10px] uppercase tracking-[0.22em] text-[#EDE6DC]">
                  {card.subtitle}
                </p>
              </div>
            </Link>
          ))}
        </div>

        <div className="mt-10 text-center">
          <Link
            to={current.ctaTo}
            className="inline-block border-b border-[#161412] pb-1 text-[11px] uppercase tracking-[0.28em] text-[#161412] transition-colors hover:border-[#A6895B] hover:text-[#A6895B]"
          >
            {current.ctaLabel}
          </Link>
        </div>
      </section>

      {/* 3. PRIVATE CONSULTATIONS EDITORIAL BAND */}
      <section className="bg-[#F3EFEA] py-20 lg:py-24">
        <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-10 px-6 md:grid-cols-12 lg:px-12">
          <div className="md:col-span-6">
            <h2 className="font-editorial text-4xl font-normal leading-tight text-[#161412] sm:text-5xl">
              {landingConfig.consultationsTitle}{" "}
              <span className="italic text-[#6E675F]">
                {landingConfig.consultationsHighlight}
              </span>
            </h2>
          </div>

          <div className="border-t border-[#161412]/15 pt-6 md:col-span-6 md:border-l md:border-t-0 md:pl-12 md:pt-0">
            <p className="text-[10px] uppercase tracking-[0.28em] text-[#A6895B]">
              Private Consultations
            </p>
            <p className="mt-3 text-sm leading-relaxed text-[#6E675F]">
              {landingConfig.consultationsBody}
            </p>
            <Link
              to="/book-an-appointment"
              className="mt-6 inline-block border-b border-[#161412] pb-1 text-[11px] uppercase tracking-[0.26em] text-[#161412] transition-colors hover:border-[#A6895B] hover:text-[#A6895B]"
            >
              Request an Appointment
            </Link>
          </div>
        </div>
      </section>

      {/* 4. HAUTE COUTURE PORTRAIT STRIP PREVIEW (Michael Cinco Pattern) */}
      <section className="pt-4">
        <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3 lg:grid-cols-6">
          {COUTURE_STRIP_SLICES.map((slice, idx) => (
            <Link
              key={idx}
              to="/haute-couture"
              className="group relative aspect-[2/3] overflow-hidden bg-[#F3EFEA] lg:aspect-[1/2]"
            >
              <img
                src={landingConfig.coutureStripImages?.[idx] || slice.image}
                alt={slice.alt}
                className={`h-full w-full object-cover transition-transform duration-700 group-hover:scale-105 ${slice.pos}`}
              />
            </Link>
          ))}
        </div>

        <div className="py-16 text-center px-6">
          <h2 className="font-editorial text-4xl font-normal text-[#161412] sm:text-5xl">
            {landingConfig.coutureStripTitle}
          </h2>
          <Link
            to="/haute-couture"
            className="mt-5 inline-block border-b border-[#161412] pb-1 text-[11px] uppercase tracking-[0.28em] text-[#161412] transition-colors hover:border-[#A6895B] hover:text-[#A6895B]"
          >
            {landingConfig.coutureStripCta}
          </Link>
          <div className="mt-4 flex items-center justify-center gap-4 text-[10px] uppercase tracking-[0.22em] text-[#6E675F]">
            <Link to="/couture-archive" className="hover:text-[#161412]">
              2024 – 2025 Archive
            </Link>
            <span>•</span>
            <Link to="/haute-couture" className="hover:text-[#161412]">
              2026 – 2027 Collection
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
