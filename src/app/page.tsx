"use client";

import React, { useState, useMemo } from "react";
import Navbar from "@/components/Navbar";
import SelectionDrawer, { BagItem } from "@/components/SelectionDrawer";
import CreationModal from "@/components/CreationModal";
import SalonBooking from "@/components/SalonBooking";
import {
  CREATIONS,
  MILESTONES,
  ATELIER_FILMS,
  Creation,
  CurrencyCode,
  LineCategory,
  SilhouetteMood,
  BridalCut,
  formatPrice,
} from "@/data/collections";

export default function HomePage() {
  const [currency, setCurrency] = useState<CurrencyCode>("USD");
  const [lineFilter, setLineFilter] = useState<"all" | LineCategory>("all");
  const [moodFilter, setMoodFilter] = useState<"all" | SilhouetteMood>("all");
  const [seasonFilter, setSeasonFilter] = useState<string>("all");
  const [bridalCutFilter, setBridalCutFilter] = useState<"all" | BridalCut>("all");
  const [activeCreation, setActiveCreation] = useState<Creation | null>(null);

  const [fittingItems, setFittingItems] = useState<Creation[]>([]);
  const [bagItems, setBagItems] = useState<BagItem[]>([]);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerTab, setDrawerTab] = useState<"fitting" | "bag">("fitting");

  const filteredCreations = useMemo(() => {
    return CREATIONS.filter((item) => {
      const matchLine = lineFilter === "all" || item.line === lineFilter;
      const matchMood = moodFilter === "all" || item.mood === moodFilter;
      const matchSeason =
        seasonFilter === "all" || item.seasonYear === seasonFilter;
      const matchBridalCut =
        bridalCutFilter === "all" || item.bridalCut === bridalCutFilter;
      return matchLine && matchMood && matchSeason && matchBridalCut;
    });
  }, [lineFilter, moodFilter, seasonFilter, bridalCutFilter]);

  const handleToggleFitting = (creation: Creation) => {
    setFittingItems((prev) => {
      const exists = prev.some((i) => i.id === creation.id);
      if (exists) return prev.filter((i) => i.id !== creation.id);
      return [...prev, creation];
    });
  };

  const handleAcquireRTW = (creation: Creation, size: string) => {
    setBagItems((prev) => {
      const existing = prev.find(
        (i) => i.creation.id === creation.id && i.size === size
      );
      if (existing) {
        return prev.map((i) =>
          i.creation.id === creation.id && i.size === size
            ? { ...i, quantity: i.quantity + 1 }
            : i
        );
      }
      return [...prev, { creation, size, quantity: 1 }];
    });
    setActiveCreation(null);
    setDrawerTab("bag");
    setDrawerOpen(true);
  };

  const handleUpdateBagQty = (id: string, size: string, delta: number) => {
    setBagItems((prev) =>
      prev
        .map((i) =>
          i.creation.id === id && i.size === size
            ? { ...i, quantity: i.quantity + delta }
            : i
        )
        .filter((i) => i.quantity > 0)
    );
  };

  const handleBookFromModal = (creation: Creation) => {
    if (!fittingItems.some((i) => i.id === creation.id)) {
      setFittingItems((prev) => [...prev, creation]);
    }
    setActiveCreation(null);
    const el = document.getElementById("private-salon");
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  const scrollToSalon = () => {
    const el = document.getElementById("private-salon");
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div id="top" className="min-h-screen bg-[#FAF8F5] text-[#161412]">
      <Navbar
        currency={currency}
        onCurrencyChange={setCurrency}
        bagCount={bagItems.reduce((sum, i) => sum + i.quantity, 0)}
        fittingCount={fittingItems.length}
        onOpenSelection={(tab) => {
          setDrawerTab(tab);
          setDrawerOpen(true);
        }}
        onSelectLineFilter={(line) => setLineFilter(line)}
      />

      {/* 1. LUMINOUS EDITORIAL HERO */}
      <section className="relative flex min-h-[84vh] items-end overflow-hidden bg-[#F3EFEA]">
        <img
          src="/images/hero-couture.jpg"
          alt="Rian Fernandez Atelier Haute Couture"
          className="absolute inset-0 h-full w-full object-cover object-center"
        />
        {/* Subtle luminous alabaster-to-obsidian editorial scrim */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#161412]/75 via-[#161412]/20 to-transparent" />

        <div className="relative z-10 mx-auto w-full max-w-7xl px-6 pb-16 pt-32 lg:px-12 lg:pb-24">
          <p className="text-[10px] uppercase tracking-[0.36em] text-[#EDE6DC]">
            Haute Couture · Bridal · Ready-to-Wear
          </p>
          <h1 className="mt-4 max-w-3xl font-editorial text-5xl font-light leading-[1.06] text-[#FAF8F5] sm:text-6xl lg:text-7xl">
            Sculpted in Light.
            <span className="block italic font-normal text-[#EDE6DC]">
              Handcrafted in the Philippines.
            </span>
          </h1>
          <p className="mt-5 max-w-xl text-xs leading-relaxed tracking-wide text-[#FAF8F5]/85 sm:text-sm">
            Founded in 2012 by Rian Fernandez, the house unites architectural
            silhouettes, hand-sewn Swarovski crystallization, and Filipino
            heritage artistry for the world’s most luminous stages.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <a
              href="#collections"
              className="bg-[#FAF8F5] px-8 py-4 text-[11px] uppercase tracking-[0.26em] text-[#161412] transition-colors hover:bg-[#A6895B] hover:text-[#FAF8F5]"
            >
              Explore Creations
            </a>
            <button
              type="button"
              onClick={scrollToSalon}
              className="border border-[#FAF8F5]/60 bg-[#161412]/30 px-8 py-4 text-[11px] uppercase tracking-[0.26em] text-[#FAF8F5] backdrop-blur-xs transition-colors hover:border-[#FAF8F5] hover:bg-[#FAF8F5]/15"
            >
              Book Private Salon
            </button>
          </div>
        </div>
      </section>

      {/* 2. THE HOUSE & HERITAGE */}
      <section
        id="atelier-heritage"
        className="mx-auto max-w-7xl px-6 py-24 lg:px-12 lg:py-32"
      >
        <div className="grid grid-cols-1 items-center gap-14 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <div className="relative aspect-[3/4] overflow-hidden bg-[#F3EFEA]">
              <img
                src="/images/bridal-editorial.jpg"
                alt="Rian Fernandez Bridal Couture Craftsmanship"
                className="h-full w-full object-cover object-top"
              />
            </div>
          </div>

          <div className="lg:col-span-6 lg:pl-8">
            <p className="text-[10px] uppercase tracking-[0.32em] text-[#A6895B]">
              The House · Est. 2012
            </p>
            <h2 className="mt-3 font-editorial text-4xl font-normal leading-tight text-[#161412] sm:text-5xl">
              From Alcala, Pangasinan to the Global Runway
            </h2>
            <div className="mt-6 space-y-4 text-sm leading-relaxed text-[#6E675F]">
              <p>
                Trained in theatrical costume design before formalizing his
                craft at <strong className="font-medium text-[#161412]">LaSalle College of the Arts in Singapore</strong>,
                Rian Fernandez established his signature atelier in 2012 with a
                singular devotion: to elevate Filipino hand-embroidery and
                sculptural tailoring onto the international couture stage.
              </p>
              <p>
                A distinguished member of the{" "}
                <strong className="font-medium text-[#161412]">
                  ASEAN Fashion Designers Council
                </strong>
                , his collections have graced{" "}
                <strong className="font-medium text-[#161412]">
                  New York Fashion Week
                </strong>{" "}
                and{" "}
                <strong className="font-medium text-[#161412]">
                  Arab Fashion Week
                </strong>
                —blending modern royal romance with intricate metalcraft and
                crystal beadwork.
              </p>
            </div>

            <div className="mt-10 grid grid-cols-3 gap-6 border-t border-[#161412]/10 pt-8">
              <div>
                <p className="font-editorial text-3xl text-[#161412]">2012</p>
                <p className="mt-1 text-[10px] uppercase tracking-[0.2em] text-[#6E675F]">
                  Atelier Founded
                </p>
              </div>
              <div>
                <p className="font-editorial text-3xl text-[#161412]">500+</p>
                <p className="mt-1 text-[10px] uppercase tracking-[0.2em] text-[#6E675F]">
                  Hours Per Couture Gown
                </p>
              </div>
              <div>
                <p className="font-editorial text-3xl text-[#161412]">Global</p>
                <p className="mt-1 text-[10px] uppercase tracking-[0.2em] text-[#6E675F]">
                  Manila · NYFW · Dubai
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. COLLECTIONS: COUTURE, BRIDAL & READY-TO-WEAR */}
      <section
        id="collections"
        className="border-t border-[#161412]/10 bg-[#FAF8F5] py-24 lg:py-32"
      >
        <div className="mx-auto max-w-7xl px-6 lg:px-12">
          <div className="flex flex-col items-start justify-between gap-6 border-b border-[#161412]/10 pb-8 md:flex-row md:items-end">
            <div>
              <p className="text-[10px] uppercase tracking-[0.32em] text-[#A6895B]">
                Curated Lookbook
              </p>
              <h2 className="mt-2 font-editorial text-4xl font-normal text-[#161412] sm:text-5xl">
                The Collections
              </h2>
            </div>

            {/* Primary Line Tabs */}
            <div className="flex flex-wrap gap-2">
              {(
                [
                  { id: "all", label: "All Creations" },
                  { id: "couture", label: "Haute Couture" },
                  { id: "bridal", label: "Bridal Couture" },
                  { id: "rtw", label: "Ready-to-Wear" },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setLineFilter(tab.id)}
                  className={`px-4 py-2.5 text-[10px] uppercase tracking-[0.22em] transition-colors ${
                    lineFilter === tab.id
                      ? "bg-[#161412] text-[#FAF8F5]"
                      : "border border-[#161412]/15 text-[#6E675F] hover:border-[#161412] hover:text-[#161412]"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Silhouette Mood, Bridal Cut & Season Archive Filters */}
          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-[10px] uppercase tracking-[0.22em] text-[#6E675F]">
                Silhouette:
              </span>
              {(
                ["all", "Architectural", "Romantic", "Beaded", "Minimalist"] as const
              ).map((mood) => (
                <button
                  key={mood}
                  type="button"
                  onClick={() => setMoodFilter(mood)}
                  className={`text-[11px] tracking-[0.14em] transition-colors ${
                    moodFilter === mood
                      ? "text-[#161412] underline decoration-[#A6895B] underline-offset-8 font-medium"
                      : "text-[#6E675F] hover:text-[#161412]"
                  }`}
                >
                  {mood === "all" ? "All Silhouettes" : mood}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-4">
              {lineFilter === "bridal" && (
                <select
                  aria-label="Filter by bridal cut"
                  value={bridalCutFilter}
                  onChange={(e) =>
                    setBridalCutFilter(e.target.value as "all" | BridalCut)
                  }
                  className="border border-[#161412]/15 bg-transparent px-3 py-1.5 text-[10px] uppercase tracking-[0.18em] text-[#161412] outline-none"
                >
                  <option value="all">All Bridal Cuts</option>
                  <option value="A-Line">A-Line</option>
                  <option value="Ballgown">Ballgown</option>
                  <option value="Trumpet">Trumpet</option>
                  <option value="Column">Column</option>
                </select>
              )}

              <select
                aria-label="Filter by season archive"
                value={seasonFilter}
                onChange={(e) => setSeasonFilter(e.target.value)}
                className="border border-[#161412]/15 bg-transparent px-3 py-1.5 text-[10px] uppercase tracking-[0.18em] text-[#161412] outline-none"
              >
                <option value="all">All Seasons &amp; Archives</option>
                <option value="2026–2027">2026–2027 Collection</option>
                <option value="2024–2025">2024–2025 Archive</option>
                <option value="2022–2023">2022–2023 Crown Archive</option>
              </select>
            </div>
          </div>

          {/* Editorial Grid */}
          <div className="mt-12 grid grid-cols-1 gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
            {filteredCreations.map((item) => (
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
                  <div className="absolute inset-x-0 bottom-0 translate-y-2 bg-gradient-to-t from-[#161412]/70 to-transparent p-5 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
                    <span className="text-[10px] uppercase tracking-[0.24em] text-[#FAF8F5]">
                      {item.line === "rtw"
                        ? "Inspect & Acquire →"
                        : "Inspect Craftsmanship →"}
                    </span>
                  </div>
                </div>

                <div className="mt-4 flex items-baseline justify-between gap-4">
                  <div>
                    <p className="text-[9px] uppercase tracking-[0.24em] text-[#A6895B]">
                      {item.line === "couture"
                        ? "Haute Couture"
                        : item.line === "bridal"
                        ? "Bridal Couture"
                        : "Ready-to-Wear"}
                    </p>
                    <h3 className="mt-1 font-editorial text-2xl text-[#161412]">
                      {item.title}
                    </h3>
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
        </div>
      </section>

      {/* 4. ATELIER FILMS & RUNWAY NARRATIVES (Paolo Sebastian Inspiration) */}
      <section
        id="films"
        className="border-t border-[#161412]/10 bg-[#FAF8F5] py-24 lg:py-32"
      >
        <div className="mx-auto max-w-7xl px-6 lg:px-12">
          <div className="flex flex-col justify-between gap-4 border-b border-[#161412]/10 pb-8 sm:flex-row sm:items-end">
            <div>
              <p className="text-[10px] uppercase tracking-[0.32em] text-[#A6895B]">
                Atelier Films &amp; Storybook Chapters
              </p>
              <h2 className="mt-2 font-editorial text-4xl font-normal text-[#161412] sm:text-5xl">
                Motion &amp; Savoir-Faire
              </h2>
            </div>
            <p className="max-w-md text-xs leading-relaxed text-[#6E675F]">
              Cinematic monographs documenting hand-beading, architectural
              draping, and runway presentations from Alcala to New York.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-3">
            {ATELIER_FILMS.map((film) => (
              <div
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
                  <h3 className="mt-1.5 font-editorial text-2xl text-[#161412]">
                    {film.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#6E675F]">
                    {film.synopsis}
                  </p>
                  <p className="mt-4 text-[10px] uppercase tracking-[0.2em] text-[#161412]/70">
                    {film.location}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. THE CROWN & RED CARPET ARCHIVE */}
      <section
        id="crown-archive"
        className="border-t border-[#161412]/10 bg-[#F3EFEA] py-24 lg:py-32"
      >
        <div className="mx-auto max-w-7xl px-6 lg:px-12">
          <div className="grid grid-cols-1 items-center gap-14 lg:grid-cols-12">
            <div className="order-2 lg:order-1 lg:col-span-7">
              <p className="text-[10px] uppercase tracking-[0.32em] text-[#A6895B]">
                Global Milestones
              </p>
              <h2 className="mt-3 font-editorial text-4xl font-normal text-[#161412] sm:text-5xl">
                The Crown &amp; Red Carpet Archive
              </h2>
              <p className="mt-4 max-w-xl text-sm leading-relaxed text-[#6E675F]">
                Recognized worldwide for engineering championship-caliber
                eveningwear that commands the Miss Universe stage and
                international fashion capitals.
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
                      <h3 className="font-editorial text-xl text-[#161412]">
                        {m.title}
                      </h3>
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

            <div className="order-1 lg:order-2 lg:col-span-5">
              <div className="relative aspect-[3/4] overflow-hidden bg-[#161412]">
                <img
                  src="/images/pageant-crown.jpg"
                  alt="Rian Fernandez Midnight Sovereign Crown Gown"
                  className="h-full w-full object-cover object-top"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. PRIVATE SALON BOOKING */}
      <SalonBooking fittingItems={fittingItems} />

      {/* 6. FOOTER */}
      <footer className="border-t border-[#161412]/10 bg-[#FAF8F5] py-16">
        <div className="mx-auto max-w-7xl px-6 lg:px-12">
          <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <p className="font-editorial text-2xl tracking-[0.2em] text-[#161412]">
                RIAN FERNANDEZ
              </p>
              <p className="mt-1 text-[9px] uppercase tracking-[0.38em] text-[#A6895B]">
                Atelier · Est. 2012
              </p>
              <p className="mt-4 text-xs leading-relaxed text-[#6E675F]">
                Architectural haute couture, bridal creations, and refined
                ready-to-wear crafted in the Philippines.
              </p>
            </div>

            <div>
              <h4 className="text-[10px] uppercase tracking-[0.24em] text-[#161412]">
                Flagship Atelier
              </h4>
              <p className="mt-3 text-xs leading-relaxed text-[#6E675F]">
                20 Namtan Bldg., National Road
                <br />
                Alcala, Pangasinan, Philippines
                <br />
                +63 906 587 2888
              </p>
            </div>

            <div>
              <h4 className="text-[10px] uppercase tracking-[0.24em] text-[#161412]">
                Metro Manila &amp; Global
              </h4>
              <p className="mt-3 text-xs leading-relaxed text-[#6E675F]">
                Makati Private Salon (By Appointment)
                <br />
                International Virtual Fittings
                <br />
                Instagram: @rianfernandez888
              </p>
            </div>

            <div>
              <h4 className="text-[10px] uppercase tracking-[0.24em] text-[#161412]">
                Collections
              </h4>
              <ul className="mt-3 space-y-2 text-xs text-[#6E675F]">
                <li>
                  <a href="#collections" className="hover:text-[#161412]">
                    Haute Couture
                  </a>
                </li>
                <li>
                  <a href="#collections" className="hover:text-[#161412]">
                    Bridal Couture
                  </a>
                </li>
                <li>
                  <a href="#collections" className="hover:text-[#161412]">
                    Ready-to-Wear Capsule
                  </a>
                </li>
                <li>
                  <a href="#private-salon" className="hover:text-[#161412]">
                    Private Salon Appointments
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-[#161412]/10 pt-8 text-[10px] uppercase tracking-[0.2em] text-[#6E675F] sm:flex-row">
            <p>© {new Date().getFullYear()} Rian Fernandez Atelier. All Rights Reserved.</p>
            <p>Alcala · Makati · New York · Dubai</p>
          </div>
        </div>
      </footer>

      {/* Modals & Drawers */}
      <CreationModal
        creation={activeCreation}
        currency={currency}
        isSavedToFitting={
          activeCreation
            ? fittingItems.some((i) => i.id === activeCreation.id)
            : false
        }
        onClose={() => setActiveCreation(null)}
        onToggleFitting={handleToggleFitting}
        onAcquireRTW={handleAcquireRTW}
        onBookConsultation={handleBookFromModal}
      />

      <SelectionDrawer
        isOpen={drawerOpen}
        activeTab={drawerTab}
        onTabChange={setDrawerTab}
        onClose={() => setDrawerOpen(false)}
        fittingItems={fittingItems}
        onRemoveFitting={(id) =>
          setFittingItems((prev) => prev.filter((i) => i.id !== id))
        }
        bagItems={bagItems}
        onUpdateBagQty={handleUpdateBagQty}
        onClearBag={() => setBagItems([])}
        currency={currency}
        onProceedToSalon={scrollToSalon}
      />
    </div>
  );
}
