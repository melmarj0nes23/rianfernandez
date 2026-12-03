import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useAtelier } from "@/context/AtelierContext";

type ShowcaseTab = "rtw" | "archive" | "bridal" | "films";

const SHOWCASE_DATA: Record<
  ShowcaseTab,
  {
    ctaLabel: string;
    ctaTo: string;
    cards: {
      title: string;
      subtitle: string;
      image: string;
      pos?: string;
      to: string;
    }[];
  }
> = {
  rtw: {
    ctaLabel: "All Ready-to-Wear",
    ctaTo: "/ready-to-wear",
    cards: [
      {
        title: "Evening Columns",
        subtitle: "Sculpted Silk & Crystal",
        image: "/images/hero-couture.jpg",
        pos: "object-[55%_25%]",
        to: "/ready-to-wear",
      },
      {
        title: "Atelier Tailoring",
        subtitle: "Hand-Beaded Lapels",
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
        subtitle: "Private Capsule Fitting",
        image: "/images/hero-couture.jpg",
        pos: "object-center",
        to: "/book-an-appointment",
      },
    ],
  },
  archive: {
    ctaLabel: "Enter The Crown Archive",
    ctaTo: "/couture-archive",
    cards: [
      {
        title: "Miss Universe 2022",
        subtitle: "R’Bonney Gabriel · USA",
        image: "/images/pageant-crown.jpg",
        pos: "object-top",
        to: "/couture-archive",
      },
      {
        title: "Thep Kinnaree 2024",
        subtitle: "Opal Suchata · Thailand",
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
        title: "New York & Dubai",
        subtitle: "International Runways",
        image: "/images/hero-couture.jpg",
        pos: "object-center",
        to: "/atelier",
      },
    ],
  },
  bridal: {
    ctaLabel: "All Bridal Couture",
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
    ctaLabel: "Explore Atelier Films",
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
        subtitle: "Chapter II · Makati Atelier",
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
  { image: "/images/hero-couture.jpg", pos: "object-[42%_15%]", alt: "Rian Fernandez Couture I" },
  { image: "/images/bridal-editorial.jpg", pos: "object-top", alt: "Rian Fernandez Couture II" },
  { image: "/images/pageant-crown.jpg", pos: "object-top", alt: "Rian Fernandez Couture III" },
  { image: "/images/hero-couture.jpg", pos: "object-[45%_35%]", alt: "Rian Fernandez Couture IV" },
  { image: "/images/bridal-editorial.jpg", pos: "object-[50%_40%]", alt: "Rian Fernandez Couture V" },
  { image: "/images/pageant-crown.jpg", pos: "object-[50%_40%]", alt: "Rian Fernandez Couture VI" },
];

export default function LandingPage() {
  const [activeTab, setActiveTab] = useState<ShowcaseTab>("rtw");
  const { landingConfig } = useAtelier();
  const current = SHOWCASE_DATA[activeTab];

  const getTabCoverFallback = (tab: ShowcaseTab, idx: number, defaultImg: string) => {
    if (idx !== 0) return defaultImg;
    if (tab === "rtw") return landingConfig.rtwCoverImage || defaultImg;
    if (tab === "archive") return landingConfig.crownCoverImage || defaultImg;
    if (tab === "bridal") return landingConfig.bridalCoverImage || defaultImg;
    return landingConfig.filmsCoverImage || defaultImg;
  };

  return (
    <main className="bg-[#FAF8F5] text-[#161412]">
      {/* 1. FULL-VIEWPORT EDITORIAL HERO */}
      <section
        id="landing-hero"
        className="relative flex h-[calc(100svh-4rem)] min-h-[520px] items-end justify-center overflow-hidden bg-[#F3EFEA] sm:h-[calc(100svh-5rem)]"
      >
        <img
          src={landingConfig.heroImage}
          alt="Rian Fernandez Atelier Haute Couture"
          className="absolute inset-0 h-full w-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#161412]/85 via-[#161412]/30 to-transparent" />

        <div className="relative z-10 px-6 pb-14 text-center sm:pb-16">
          <p className="text-[11px] font-medium uppercase tracking-[0.34em] text-[#EDE6DC]">
            {landingConfig.heroEyebrow}
          </p>
          <h1 className="mt-2 font-editorial text-5xl font-light text-[#FAF8F5] drop-shadow-sm sm:text-6xl lg:text-7xl">
            {landingConfig.heroTitle}{" "}
            <span className="italic font-normal text-[#EDE6DC]">
              {landingConfig.heroSubtitle}
            </span>
          </h1>
          <Link
            to="/haute-couture"
            className="mt-6 inline-block border-b border-[#FAF8F5] pb-1 text-xs uppercase tracking-[0.26em] text-[#FAF8F5] transition-colors hover:border-[#EDE6DC] hover:text-[#EDE6DC]"
          >
            {landingConfig.heroCta}
          </Link>
        </div>
      </section>

      {/* 2. TABBED CATEGORY SHOWCASE (Edge-to-Edge 4-Card Editorial Preview) */}
      <section className="w-full px-3 py-14 sm:px-6 lg:px-8 lg:py-24">
        <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2.5 border-b border-[#161412]/10 pb-6 sm:gap-12">
          {(
            [
              { id: "rtw", label: "Ready-to-Wear" },
              { id: "archive", label: "The Crown Archive" },
              { id: "bridal", label: "Bridal Couture" },
              { id: "films", label: "Atelier Films" },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`font-editorial text-xl transition-colors sm:text-3xl ${
                activeTab === tab.id
                  ? "italic text-[#161412] underline decoration-[#7D633A] underline-offset-8"
                  : "text-[#4A443E] hover:text-[#161412]"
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
                src={
                  landingConfig.showcaseImages?.[activeTab]?.[idx] ||
                  getTabCoverFallback(activeTab, idx, card.image)
                }
                alt={card.title}
                className={`h-full w-full object-cover transition-transform duration-700 group-hover:scale-105 ${
                  card.pos || "object-center"
                }`}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#161412]/88 via-[#161412]/35 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-6 text-center">
                <h3 className="font-editorial text-2xl text-[#FAF8F5] drop-shadow-xs">
                  {card.title}
                </h3>
                <p className="mt-1 text-[11px] uppercase tracking-[0.2em] text-[#FAF8F5]/95">
                  {card.subtitle}
                </p>
              </div>
            </Link>
          ))}
        </div>

        <div className="mt-10 text-center">
          <Link
            to={current.ctaTo}
            className="inline-block border-b border-[#161412] pb-1 text-[11px] uppercase tracking-[0.28em] text-[#161412] transition-colors hover:border-[#7D633A] hover:text-[#7D633A]"
          >
            {current.ctaLabel}
          </Link>
        </div>
      </section>

      {/* 3. PRIVATE ATELIER CONSULTATIONS BAND */}
      <section className="bg-[#F3EFEA] py-20 lg:py-24">
        <div className="grid w-full grid-cols-1 items-center gap-10 px-6 md:grid-cols-12 sm:px-10 lg:px-16">
          <div className="md:col-span-6">
            <h2 className="font-editorial text-4xl font-normal leading-tight text-[#161412] sm:text-5xl">
              {landingConfig.consultationsTitle === "Alcala · Makati · Worldwide"
                ? "By Private Appointment,"
                : landingConfig.consultationsTitle}
              <span className="mt-1 block italic text-[#4A443E]">
                {landingConfig.consultationsHighlight === "Enter the Private Atelier"
                  ? "Step Inside the Atelier."
                  : landingConfig.consultationsHighlight}
              </span>
            </h2>
          </div>

          <div className="border-t border-[#161412]/15 pt-6 md:col-span-6 md:border-l md:border-t-0 md:pl-12 md:pt-0">
            <p className="text-[11px] font-medium uppercase tracking-[0.26em] text-[#7D633A]">
              Private Atelier Appointments
            </p>
            <p className="mt-3 text-sm leading-relaxed text-[#4A443E]">
              {landingConfig.consultationsBody}
            </p>
            <Link
              to="/book-an-appointment"
              className="mt-6 inline-block border-b border-[#161412] pb-1 text-xs uppercase tracking-[0.24em] text-[#161412] transition-colors hover:border-[#7D633A] hover:text-[#7D633A]"
            >
              Request an Appointment
            </Link>
          </div>
        </div>
      </section>

      {/* 4. HAUTE COUTURE PORTRAIT STRIP PREVIEW */}
      <section className="pt-4">
        <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3 lg:grid-cols-6">
          {COUTURE_STRIP_SLICES.map((slice, idx) => (
            <Link
              key={idx}
              to="/haute-couture"
              className="group relative aspect-[2/3] overflow-hidden bg-[#F3EFEA] lg:aspect-[1/2]"
            >
              <img
                src={
                  landingConfig.coutureStripImages?.[idx] ||
                  (idx === 0
                    ? landingConfig.coutureCoverImage || slice.image
                    : slice.image)
                }
                alt={slice.alt}
                className={`h-full w-full object-cover transition-transform duration-700 group-hover:scale-105 ${slice.pos}`}
              />
            </Link>
          ))}
        </div>

        <div className="px-6 py-16 text-center">
          <p className="text-[10px] font-medium uppercase tracking-[0.3em] text-[#7D633A]">
            Rian Fernandez Atelier
          </p>
          <h2 className="mt-2 font-editorial text-4xl font-normal text-[#161412] sm:text-5xl">
            Haute Couture Presentations
          </h2>
          <Link
            to="/haute-couture"
            className="mt-5 inline-block border-b border-[#161412] pb-1 text-[11px] uppercase tracking-[0.28em] text-[#161412] transition-colors hover:border-[#7D633A] hover:text-[#7D633A]"
          >
            View the Collection
          </Link>
          <div className="mt-4 flex items-center justify-center gap-4 text-[11px] uppercase tracking-[0.2em] text-[#4A443E]">
            <Link to="/couture-archive" className="hover:text-[#161412]">
              The Crown Archive
            </Link>
            <span>•</span>
            <Link to="/atelier" className="hover:text-[#161412]">
              Heritage &amp; Craft
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
