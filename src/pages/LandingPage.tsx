import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { LineCategory, getCreationSlug } from "@/data/collections";
import { useAtelier } from "@/context/AtelierContext";

type LandingCategoryKey = "rtw" | "couture" | "bridal" | "archive";

const LANDING_SECTIONS: {
  key: LandingCategoryKey;
  line: LineCategory;
  id: string;
  label: string;
  to: string;
  ctaFallback: string;
  fallbacks: string[];
}[] = [
  {
    key: "rtw",
    line: "rtw",
    id: "landing-rtw",
    label: "Ready-to-Wear",
    to: "/ready-to-wear",
    ctaFallback: "Explore Ready-to-Wear",
    fallbacks: [
      "/images/hero-couture.jpg",
      "/images/pageant-crown.jpg",
      "/images/bridal-editorial.jpg",
      "/images/hero-couture.jpg",
    ],
  },
  {
    key: "couture",
    line: "couture",
    id: "landing-couture",
    label: "Haute Couture",
    to: "/haute-couture",
    ctaFallback: "Explore Haute Couture",
    fallbacks: [
      "/images/hero-couture.jpg",
      "/images/pageant-crown.jpg",
      "/images/bridal-editorial.jpg",
      "/images/hero-couture.jpg",
    ],
  },
  {
    key: "bridal",
    line: "bridal",
    id: "landing-bridal",
    label: "Bridal Couture",
    to: "/bridal",
    ctaFallback: "Explore Bridal Couture",
    fallbacks: [
      "/images/bridal-editorial.jpg",
      "/images/hero-couture.jpg",
      "/images/bridal-editorial.jpg",
      "/images/hero-couture.jpg",
    ],
  },
  {
    key: "archive",
    line: "archive",
    id: "landing-archive",
    label: "Atelier Archive",
    to: "/atelier-archive",
    ctaFallback: "Explore Atelier Archive",
    fallbacks: [
      "/images/hero-couture.jpg",
      "/images/bridal-editorial.jpg",
      "/images/pageant-crown.jpg",
      "/images/hero-couture.jpg",
    ],
  },
];

export default function LandingPage() {
  const { creations, landingConfig } = useAtelier();
  const [activeSection, setActiveSection] = useState<string>("landing-rtw");
  const [subheaderPinned, setSubheaderPinned] = useState(false);
  const subheaderSentinelRef = useRef<HTMLDivElement>(null);
  const subheaderScrollRef = useRef<HTMLDivElement>(null);
  const tabButtonRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  useEffect(() => {
    const heroEl = document.getElementById("landing-hero");
    if (!heroEl) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setSubheaderPinned(!entry.isIntersecting);
      },
      { threshold: 0, rootMargin: "-64px 0px 0px 0px" }
    );

    observer.observe(heroEl);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const container = subheaderScrollRef.current;
    const btn = tabButtonRefs.current[activeSection];
    if (!container || !btn) return;
    if (container.scrollWidth <= container.clientWidth) return;
    const targetLeft =
      btn.offsetLeft - container.clientWidth / 2 + btn.clientWidth / 2;
    container.scrollTo({ left: Math.max(0, targetLeft), behavior: "smooth" });
  }, [activeSection]);

  useEffect(() => {
    const els = LANDING_SECTIONS.map((s) =>
      document.getElementById(s.id)
    ).filter((el): el is HTMLElement => Boolean(el));
    if (els.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible?.target.id) {
          setActiveSection(visible.target.id);
        }
      },
      { rootMargin: "-25% 0px -45% 0px", threshold: [0.1, 0.35, 0.6] }
    );

    els.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const scrollToSection = (id: string) => {
    setActiveSection(id);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <main className="bg-[#FFFFFF] text-[#161412]">
      {/* 1. FULL-VIEWPORT EDITORIAL HERO */}
      <section
        id="landing-hero"
        className="relative flex h-[calc(100svh-4rem)] min-h-[520px] items-end justify-center overflow-hidden bg-[#F6F5F3] sm:h-[calc(100svh-5rem)]"
      >
        <img
          src={landingConfig.heroImage}
          alt="Rian Fernandez Atelier Haute Couture"
          className="absolute inset-0 h-full w-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#161412]/80 via-[#161412]/30 to-transparent" />

        <div className="relative z-10 px-6 pb-14 text-center sm:pb-16">
          <p className="text-[11px] font-medium uppercase tracking-[0.34em] text-[#EDE6DC]">
            {landingConfig.heroEyebrow}
          </p>
          <h1 className="mt-2 font-editorial text-5xl font-light text-[#FFFFFF] drop-shadow-sm sm:text-6xl lg:text-7xl">
            {landingConfig.heroTitle}{" "}
            <span className="italic font-normal text-[#EDE6DC]">
              {landingConfig.heroSubtitle}
            </span>
          </h1>
          <button
            type="button"
            onClick={() => scrollToSection("landing-rtw")}
            className="mt-6 inline-block border-b border-[#FFFFFF] pb-1 text-xs uppercase tracking-[0.26em] text-[#FFFFFF] transition-colors hover:border-[#EDE6DC] hover:text-[#EDE6DC]"
          >
            {landingConfig.heroCta}
          </button>
        </div>
      </section>

      {/* 2. FIXED-ON-SCROLL CATEGORY JUMP BAR (avoids iOS Safari sticky flicker) */}
      <div ref={subheaderSentinelRef} className="h-[46px] sm:h-[52px]">
        <nav
          aria-label="Atelier collections"
          className={`border-b border-[#161412]/10 bg-[#FFFFFF] [transform:translate3d(0,0,0)] ${
            subheaderPinned
              ? "fixed inset-x-0 top-16 z-30 sm:top-20"
              : "relative z-30"
          }`}
        >
        <div
          ref={subheaderScrollRef}
          className="no-scrollbar flex flex-nowrap items-center justify-start gap-6 overflow-x-auto px-4 py-3.5 sm:justify-center sm:gap-12 sm:overflow-visible sm:py-4"
        >
          {LANDING_SECTIONS.map((sec) => (
            <button
              key={sec.id}
              ref={(el) => {
                tabButtonRefs.current[sec.id] = el;
              }}
              type="button"
              onClick={() => scrollToSection(sec.id)}
              className={`shrink-0 whitespace-nowrap pb-0.5 text-[10px] uppercase tracking-[0.24em] transition-colors sm:text-[11px] ${
                activeSection === sec.id
                  ? "border-b border-[#161412] text-[#161412]"
                  : "text-[#4A443E] hover:text-[#161412]"
              }`}
            >
              {sec.label}
            </button>
          ))}
        </div>
        </nav>
      </div>

      {/* 3. EDGE-TO-EDGE 4-COLUMN SHOWCASE BANDS */}
      <div className="divide-y divide-[#161412]/8">
        {LANDING_SECTIONS.map((sec) => {
          const lineMatches = creations.filter((c) => c.line === sec.line);
          const cards = [0, 1, 2, 3].map((idx) => {
            const match = lineMatches[idx];
            if (match) {
              return {
                key: match.id,
                image: match.image,
                alt: match.title,
                to: `${sec.to}/${getCreationSlug(match)}`,
                pos: match.imagePosition || "object-top",
              };
            }
            return {
              key: `${sec.id}-fallback-${idx}`,
              image:
                landingConfig.showcaseImages?.[sec.key]?.[idx] ||
                sec.fallbacks[idx],
              alt: `${sec.label} Look ${idx + 1}`,
              to: sec.to,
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
                      className={`h-full w-full object-cover transition-transform duration-700 group-hover:scale-105 ${card.pos}`}
                    />
                  </Link>
                ))}
              </div>

              <div className="mt-8 text-center">
                <Link
                  to={sec.to}
                  className="inline-block border-b border-[#161412] pb-1 text-[10px] uppercase tracking-[0.26em] text-[#161412] transition-colors hover:border-[#7D633A] hover:text-[#7D633A]"
                >
                  {lineMatches.length > 0
                    ? `View All ${lineMatches.length} ${sec.label} ${
                        lineMatches.length === 1 ? "Look" : "Looks"
                      }`
                    : sec.ctaFallback}
                </Link>
              </div>
            </section>
          );
        })}
      </div>

      {/* 4. PRIVATE ATELIER CONSULTATIONS BAND (Centered Bridal-Style Editorial Band) */}
      <section className="border-t border-[#161412]/10 bg-[#F6F5F3] px-6 py-20 text-center lg:py-24">
        <p className="text-[10px] font-medium uppercase tracking-[0.3em] text-[#7D633A]">
          Private Atelier Appointments
        </p>
        <h2 className="mt-3 font-editorial text-4xl font-normal text-[#161412] sm:text-5xl">
          {landingConfig.consultationsTitle === "Alcala · Makati · Worldwide"
            ? "By Private Appointment,"
            : landingConfig.consultationsTitle}{" "}
          <span className="italic text-[#4A443E]">
            {landingConfig.consultationsHighlight === "Enter the Private Atelier"
              ? "Step Inside the Atelier."
              : landingConfig.consultationsHighlight}
          </span>
        </h2>
        <p className="mx-auto mt-4 max-w-lg text-sm leading-relaxed text-[#4A443E]">
          {landingConfig.consultationsBody}
        </p>
        <Link
          to="/book-an-appointment"
          className="mt-8 inline-block border-b border-[#161412] pb-1 text-[11px] uppercase tracking-[0.26em] text-[#161412] transition-colors hover:border-[#7D633A] hover:text-[#7D633A]"
        >
          Request an Appointment
        </Link>
      </section>
    </main>
  );
}
