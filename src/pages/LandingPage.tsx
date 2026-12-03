import React from "react";
import { Link } from "react-router-dom";
import { useAtelier } from "@/context/AtelierContext";

export default function LandingPage() {
  const { landingConfig } = useAtelier();

  return (
    <main className="bg-[#FAF8F5] text-[#161412]">
      {/* 1. LEFT-ANCHORED FULL-SCREEN EDITORIAL HERO */}
      <section
        id="landing-hero"
        className="relative flex h-[calc(100svh-4rem)] min-h-[520px] items-end overflow-hidden bg-[#F3EFEA] sm:h-[calc(100svh-5rem)]"
      >
        <img
          src={landingConfig.heroImage}
          alt="Rian Fernandez Atelier Haute Couture"
          className="absolute inset-0 h-full w-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#161412]/85 via-[#161412]/25 to-transparent" />

        <div className="relative z-10 w-full px-6 pb-14 sm:px-10 lg:px-14 lg:pb-20">
          <p className="text-[11px] font-medium uppercase tracking-[0.34em] text-[#EDE6DC]">
            {landingConfig.heroEyebrow}
          </p>
          <h1 className="mt-3 max-w-3xl font-editorial text-5xl font-light leading-[1.06] text-[#FAF8F5] sm:text-6xl lg:text-7xl">
            {landingConfig.heroTitle}
            <span className="mt-1 block italic font-normal text-[#EDE6DC]">
              {landingConfig.heroSubtitle}
            </span>
          </h1>
          <div className="mt-7 flex flex-wrap items-center gap-6">
            <Link
              to="/haute-couture"
              className="bg-[#FAF8F5] px-7 py-3.5 text-xs uppercase tracking-[0.24em] text-[#161412] transition-colors hover:bg-[#7D633A] hover:text-[#FAF8F5]"
            >
              {landingConfig.heroCta}
            </Link>
            <Link
              to="/bridal"
              className="border-b border-[#FAF8F5] pb-1 text-xs uppercase tracking-[0.24em] text-[#FAF8F5] transition-colors hover:border-[#EDE6DC] hover:text-[#EDE6DC]"
            >
              Bridal Couture
            </Link>
          </div>
        </div>
      </section>

      {/* 2. MONUMENTAL FULL-BLEED BRIDAL EDITORIAL (Elie Saab / Dior Restraint) */}
      <section className="pt-1.5 sm:pt-2">
        <Link
          to="/bridal"
          className="group relative flex min-h-[46vh] items-end justify-center overflow-hidden bg-[#F3EFEA] sm:min-h-[80vh]"
        >
          <img
            src={landingConfig.bridalCoverImage}
            alt="Bridal Couture — Rian Fernandez Atelier"
            className="absolute inset-0 h-full w-full object-cover object-top transition-transform duration-1000 group-hover:scale-103"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#161412]/80 via-[#161412]/15 to-transparent" />
          <div className="relative z-10 px-6 pb-10 text-center sm:pb-14 lg:pb-20">
            <p className="text-[10px] font-medium uppercase tracking-[0.3em] text-[#EDE6DC] sm:text-[11px] sm:tracking-[0.34em]">
              Bespoke Romance
            </p>
            <h2 className="mt-1.5 font-editorial text-4xl font-light text-[#FAF8F5] sm:mt-2 sm:text-6xl">
              Bridal Couture
            </h2>
            <span className="mt-4 inline-block border-b border-[#FAF8F5] pb-1 text-[11px] uppercase tracking-[0.26em] text-[#FAF8F5] sm:mt-5 sm:text-xs sm:tracking-[0.28em]">
              Explore Bridal
            </span>
          </div>
        </Link>
      </section>

      {/* 3. EDGE-TO-EDGE PHOTOGRAPHIC DIPTYCH: 2-UP ON MOBILE & DESKTOP */}
      <section className="grid grid-cols-2 gap-1.5 pt-1.5 sm:gap-2 sm:pt-2">
        <Link
          to="/ready-to-wear"
          className="group relative aspect-[3/4] overflow-hidden bg-[#F3EFEA]"
        >
          <img
            src={landingConfig.rtwCoverImage}
            alt="Ready-to-Wear — Rian Fernandez Atelier"
            className="h-full w-full object-cover object-top transition-transform duration-1000 group-hover:scale-103"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#161412]/85 via-[#161412]/20 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 px-3 pb-6 text-center sm:px-6 sm:pb-12">
            <h2 className="font-editorial text-2xl font-light text-[#FAF8F5] sm:text-4xl lg:text-5xl">
              Ready-to-Wear
            </h2>
            <span className="mt-2.5 inline-block border-b border-[#FAF8F5] pb-0.5 text-[10px] uppercase tracking-[0.2em] text-[#FAF8F5] sm:mt-4 sm:pb-1 sm:text-xs sm:tracking-[0.26em]">
              Acquire Pieces
            </span>
          </div>
        </Link>

        <Link
          to="/couture-archive"
          className="group relative aspect-[3/4] overflow-hidden bg-[#161412]"
        >
          <img
            src={landingConfig.crownCoverImage}
            alt="The Crown Archive — Rian Fernandez Atelier"
            className="h-full w-full object-cover object-top transition-transform duration-1000 group-hover:scale-103"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#161412]/85 via-[#161412]/20 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 px-3 pb-6 text-center sm:px-6 sm:pb-12">
            <h2 className="font-editorial text-2xl font-light text-[#FAF8F5] sm:text-4xl lg:text-5xl">
              The Crown Archive
            </h2>
            <span className="mt-2.5 inline-block border-b border-[#FAF8F5] pb-0.5 text-[10px] uppercase tracking-[0.2em] text-[#FAF8F5] sm:mt-4 sm:pb-1 sm:text-xs sm:tracking-[0.26em]">
              Enter Archive
            </span>
          </div>
        </Link>
      </section>

      {/* 4. FULL-BLEED ATELIER FILMS BANNER */}
      <section className="pt-1.5 sm:pt-2">
        <Link
          to="/films"
          className="group relative flex min-h-[38vh] items-center justify-center overflow-hidden bg-[#161412] sm:min-h-[70vh]"
        >
          <img
            src={landingConfig.filmsCoverImage}
            alt="Atelier Films — Motion & Savoir-Faire"
            className="absolute inset-0 h-full w-full object-cover object-top opacity-75 transition-transform duration-1000 group-hover:scale-103"
          />
          <div className="absolute inset-0 bg-[#161412]/40" />
          <div className="relative z-10 px-6 text-center">
            <p className="text-[10px] font-medium uppercase tracking-[0.3em] text-[#EDE6DC] sm:text-[11px] sm:tracking-[0.34em]">
              Motion &amp; Savoir-Faire
            </p>
            <h2 className="mt-1.5 font-editorial text-4xl font-light italic text-[#FAF8F5] sm:mt-2 sm:text-6xl">
              Atelier Films
            </h2>
            <span className="mt-4 inline-block border-b border-[#FAF8F5] pb-1 text-[11px] uppercase tracking-[0.26em] text-[#FAF8F5] sm:mt-6 sm:text-xs sm:tracking-[0.28em]">
              Watch Monographs
            </span>
          </div>
        </Link>
      </section>

      {/* 5. QUIET LUXURY SALON INVITATION */}
      <section className="bg-[#FAF8F5] px-6 py-16 text-center sm:py-24 lg:py-32">
        <p className="text-[11px] font-medium uppercase tracking-[0.32em] text-[#7D633A]">
          {landingConfig.consultationsTitle}
        </p>
        <h2 className="mt-3 font-editorial text-4xl font-light text-[#161412] sm:text-5xl">
          {landingConfig.consultationsHighlight}
        </h2>
        <Link
          to="/book-an-appointment"
          className="mt-7 inline-block border-b border-[#161412] pb-1 text-xs uppercase tracking-[0.26em] text-[#161412] transition-colors hover:border-[#7D633A] hover:text-[#7D633A]"
        >
          Request an Appointment
        </Link>
      </section>
    </main>
  );
}
