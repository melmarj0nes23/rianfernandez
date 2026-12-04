import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  LineCategory,
  MILESTONES,
  formatPrice,
  getCreationSlug,
} from "@/data/collections";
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
  const { creations, landingConfig, currency } = useAtelier();
  const [activeSection, setActiveSection] = useState<string>("landing-rtw");
  const [subheaderPinned, setSubheaderPinned] = useState(false);

  useEffect(() => {
    const heroEl = document.getElementById("landing-hero");
    if (!heroEl) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setSubheaderPinned(!entry.isIntersecting);
      },
      { threshold: 0, rootMargin: "-80px 0px 0px 0px" }
    );

    observer.observe(heroEl);
    return () => observer.disconnect();
  }, []);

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
        <div className="absolute inset-0 bg-gradient-to-t from-[#161412]/85 via-[#161412]/35 to-transparent" />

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

      {/* 2. DESKTOP-ONLY SUBHEADER JUMP BAR (hidden on mobile) */}
      <div className="hidden h-[52px] md:block">
        <nav
          aria-label="Atelier collections"
          className={`border-b border-[#161412]/10 bg-[#FFFFFF] [transform:translate3d(0,0,0)] ${
            subheaderPinned
              ? "fixed inset-x-0 top-20 z-30"
              : "relative z-30"
          }`}
        >
          <div className="flex items-center justify-center gap-12 px-4 py-4">
            {LANDING_SECTIONS.map((sec) => (
              <button
                key={sec.id}
                type="button"
                onClick={() => scrollToSection(sec.id)}
                className={`whitespace-nowrap pb-0.5 text-[11px] uppercase tracking-[0.24em] transition-colors ${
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

      {/* 3. DISTINCT EDITORIAL CATEGORY SECTIONS */}
      {(() => {
        const rtwItems = creations.filter((c) => c.line === "rtw");
        const coutureItems = creations.filter((c) => c.line === "couture");
        const bridalItems = creations.filter((c) => c.line === "bridal");

        const coutureCards = [0, 1, 2].map((idx) => {
          const match = coutureItems[idx];
          if (match) {
            return {
              key: match.id,
              image: match.image,
              title: match.title,
              subtitle: match.subtitle,
              to: `/haute-couture/${getCreationSlug(match)}`,
              pos: match.imagePosition || "object-top",
            };
          }
          return {
            key: `couture-fallback-${idx}`,
            image:
              landingConfig.showcaseImages?.couture?.[idx] ||
              "/images/bridal-editorial.jpg",
            title: "Atelier Silhouette Study",
            subtitle: "Bespoke hand-draped couture commission",
            to: "/haute-couture",
            pos: "object-[50%_20%]",
          };
        });

        const bridalCards = [0, 1, 2].map((idx) => {
          const match = bridalItems[idx];
          if (match) {
            return {
              key: match.id,
              image: match.image,
              title: match.title,
              subtitle: match.subtitle,
              to: `/bridal/${getCreationSlug(match)}`,
              pos: match.imagePosition || "object-top",
            };
          }
          const configuredBridal = landingConfig.showcaseImages?.bridal?.[idx];
          const fallbackBridalImage =
            configuredBridal && configuredBridal !== bridalItems[0]?.image
              ? configuredBridal
              : "/images/pageant-crown.jpg";
          return {
            key: `bridal-fallback-${idx}`,
            image: fallbackBridalImage,
            title: "Bespoke Bridal Fittings",
            subtitle: "Custom cathedral veil & silhouette study",
            to: "/bridal",
            pos: "object-top",
          };
        });

        const archiveImages = [
          landingConfig.showcaseImages?.archive?.[0] ||
            "/images/pageant-crown.jpg",
          landingConfig.showcaseImages?.archive?.[1] ||
            "/images/hero-couture.jpg",
          landingConfig.showcaseImages?.archive?.[2] ||
            "/images/bridal-editorial.jpg",
        ];

        return (
          <div>
            {/* 3A. READY-TO-WEAR — 3-Column Curated Lookbook */}
            <section
              id="landing-rtw"
              className="scroll-mt-32 bg-[#FFFFFF] px-6 py-16 sm:py-20 lg:py-24"
            >
              <div className="mx-auto max-w-6xl">
                <div className="mb-10 flex flex-col items-center text-center sm:mb-12">
                  <p className="text-[10px] font-medium uppercase tracking-[0.3em] text-[#7D633A]">
                    Seasonal Capsule
                  </p>
                  <h2 className="mt-2 font-editorial text-4xl font-normal text-[#161412] sm:text-5xl">
                    Ready-to-Wear
                  </h2>
                  <p className="mt-3 max-w-md text-sm text-[#4A443E]">
                    Architectural day-to-evening silhouettes crafted in limited
                    atelier runs for immediate acquisition.
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-8 md:grid-cols-3 md:gap-6">
                  {rtwItems.slice(0, 3).map((item) => (
                    <Link
                      key={item.id}
                      to={`/ready-to-wear/${getCreationSlug(item)}`}
                      className="group block"
                    >
                      <div className="aspect-[3/4] overflow-hidden bg-[#F6F5F3]">
                        <img
                          src={item.image}
                          alt={item.title}
                          className={`h-full w-full object-cover transition-transform duration-700 group-hover:scale-105 ${
                            item.imagePosition || "object-top"
                          }`}
                        />
                      </div>
                      <div className="mt-4 flex items-baseline justify-between gap-4">
                        <div>
                          <h3 className="font-editorial text-xl text-[#161412] transition-colors group-hover:text-[#7D633A]">
                            {item.title}
                          </h3>
                          <p className="mt-1 text-xs text-[#4A443E]">
                            {item.subtitle}
                          </p>
                        </div>
                        {typeof item.priceUSD === "number" && (
                          <span className="shrink-0 text-xs font-medium tracking-[0.08em] text-[#161412]">
                            {formatPrice(item.priceUSD, currency)}
                          </span>
                        )}
                      </div>
                    </Link>
                  ))}
                </div>

                <div className="mt-12 text-center">
                  <Link
                    to="/ready-to-wear"
                    className="inline-block border-b border-[#161412] pb-1 text-[10px] uppercase tracking-[0.26em] text-[#161412] transition-colors hover:border-[#7D633A] hover:text-[#7D633A]"
                  >
                    {rtwItems.length > 0
                      ? `View All ${rtwItems.length} Ready-to-Wear ${
                          rtwItems.length === 1 ? "Look" : "Looks"
                        }`
                      : "Explore Ready-to-Wear"}
                  </Link>
                </div>
              </div>
            </section>

            {/* 3B. HAUTE COUTURE — Asymmetric Flagship Split on Warm Stone */}
            <section
              id="landing-couture"
              className="scroll-mt-32 border-t border-[#161412]/10 bg-[#F6F5F3] px-6 py-16 sm:py-20 lg:py-24"
            >
              <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
                <div className="lg:col-span-4">
                  <p className="text-[10px] font-medium uppercase tracking-[0.3em] text-[#7D633A]">
                    Flagship Salon · By Commission
                  </p>
                  <h2 className="mt-3 font-editorial text-4xl font-normal text-[#161412] sm:text-5xl">
                    Haute Couture
                  </h2>
                  <p className="mt-4 text-sm leading-relaxed text-[#4A443E]">
                    One-of-one sculptural eveningwear draped, hand-beaded, and
                    finished over hundreds of atelier hours in Manila and
                    Alcala.
                  </p>
                  <Link
                    to="/haute-couture"
                    className="mt-8 inline-block border-b border-[#161412] pb-1 text-[10px] uppercase tracking-[0.26em] text-[#161412] transition-colors hover:border-[#7D633A] hover:text-[#7D633A]"
                  >
                    {coutureItems.length > 0
                      ? `View All ${coutureItems.length} Haute Couture ${
                          coutureItems.length === 1 ? "Look" : "Looks"
                        }`
                      : "Explore Haute Couture"}
                  </Link>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-12 lg:col-span-8">
                  <Link
                    key={coutureCards[0].key}
                    to={coutureCards[0].to}
                    className="group relative block aspect-[3/4] overflow-hidden bg-[#EAE7E1] sm:col-span-7 sm:aspect-auto sm:min-h-[540px]"
                  >
                    <img
                      src={coutureCards[0].image}
                      alt={coutureCards[0].title}
                      className={`h-full w-full object-cover transition-transform duration-700 group-hover:scale-105 ${coutureCards[0].pos}`}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#161412]/75 via-[#161412]/10 to-transparent" />
                    <div className="absolute inset-x-0 bottom-0 p-6 text-[#FFFFFF]">
                      <p className="font-editorial text-2xl font-normal">
                        {coutureCards[0].title}
                      </p>
                      <p className="mt-1 text-xs text-[#EDE6DC]">
                        {coutureCards[0].subtitle}
                      </p>
                    </div>
                  </Link>

                  <div className="grid grid-cols-2 gap-4 sm:col-span-5 sm:grid-cols-1">
                    {coutureCards.slice(1, 3).map((item) => (
                      <Link
                        key={item.key}
                        to={item.to}
                        className="group relative block aspect-[4/5] overflow-hidden bg-[#EAE7E1] sm:aspect-auto sm:h-[262px]"
                      >
                        <img
                          src={item.image}
                          alt={item.title}
                          className={`h-full w-full object-cover transition-transform duration-700 group-hover:scale-105 ${item.pos}`}
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#161412]/75 via-[#161412]/10 to-transparent" />
                        <div className="absolute inset-x-0 bottom-0 p-4 text-[#FFFFFF]">
                          <p className="font-editorial text-lg font-normal">
                            {item.title}
                          </p>
                          <p className="mt-0.5 line-clamp-1 text-[11px] text-[#EDE6DC]">
                            {item.subtitle}
                          </p>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            </section>

            {/* 3C. BRIDAL COUTURE — Wide 2-Column Editorial Diptych */}
            <section
              id="landing-bridal"
              className="scroll-mt-32 border-t border-[#161412]/10 bg-[#FFFFFF] px-6 py-16 sm:py-20 lg:py-24"
            >
              <div className="mx-auto max-w-6xl">
                <div className="mb-10 flex flex-col items-center text-center sm:mb-12">
                  <p className="text-[10px] font-medium uppercase tracking-[0.3em] text-[#7D633A]">
                    Bespoke Bridal
                  </p>
                  <h2 className="mt-2 font-editorial text-4xl font-normal text-[#161412] sm:text-5xl">
                    Bridal Couture
                  </h2>
                  <p className="mt-3 max-w-md font-editorial text-base italic text-[#4A443E]">
                    Sculpted silhouettes, cathedral trains, and heirloom lace.
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-8 md:grid-cols-3 md:items-start">
                  {bridalCards.map((item, idx) => (
                    <Link
                      key={item.key}
                      to={item.to}
                      className={`group block ${idx === 1 ? "md:mt-10" : ""}`}
                    >
                      <div className="aspect-[3/4] overflow-hidden bg-[#F6F5F3]">
                        <img
                          src={item.image}
                          alt={item.title}
                          className={`h-full w-full object-cover transition-transform duration-700 group-hover:scale-105 ${item.pos}`}
                        />
                      </div>
                      <div className="mt-4 flex items-baseline justify-between gap-4">
                        <div>
                          <h3 className="font-editorial text-xl text-[#161412] transition-colors group-hover:text-[#7D633A]">
                            {item.title}
                          </h3>
                          <p className="mt-1 text-xs text-[#4A443E]">
                            {item.subtitle}
                          </p>
                        </div>
                        <span className="shrink-0 text-[10px] uppercase tracking-[0.22em] text-[#7D633A]">
                          Discover
                        </span>
                      </div>
                    </Link>
                  ))}
                </div>

                <div className="mt-12 text-center">
                  <Link
                    to="/bridal"
                    className="inline-block border-b border-[#161412] pb-1 text-[10px] uppercase tracking-[0.26em] text-[#161412] transition-colors hover:border-[#7D633A] hover:text-[#7D633A]"
                  >
                    {bridalItems.length > 0
                      ? `View All ${bridalItems.length} Bridal Couture ${
                          bridalItems.length === 1 ? "Look" : "Looks"
                        }`
                      : "Explore Bridal Couture"}
                  </Link>
                </div>
              </div>
            </section>

            {/* 3D. ATELIER ARCHIVE — Dark Heritage & Milestones Contrast Band */}
            <section
              id="landing-archive"
              className="scroll-mt-32 bg-[#161412] px-6 py-16 text-[#FFFFFF] sm:py-20 lg:py-24"
            >
              <div className="mx-auto max-w-7xl">
                <div className="mb-10 flex flex-col justify-between gap-4 border-b border-[#FFFFFF]/15 pb-6 sm:flex-row sm:items-end">
                  <div>
                    <p className="text-[10px] font-medium uppercase tracking-[0.3em] text-[#C9B28A]">
                      House Heritage · Since 2012
                    </p>
                    <h2 className="mt-2 font-editorial text-4xl font-normal text-[#FFFFFF] sm:text-5xl">
                      Atelier Archive
                    </h2>
                  </div>
                  <Link
                    to="/atelier-archive"
                    className="self-start border-b border-[#FFFFFF]/70 pb-1 text-[10px] uppercase tracking-[0.26em] text-[#FFFFFF] transition-colors hover:border-[#C9B28A] hover:text-[#C9B28A] sm:self-auto"
                  >
                    Explore Atelier Archive
                  </Link>
                </div>

                <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12">
                  <div className="grid grid-cols-2 gap-4 lg:col-span-6">
                    <Link
                      to="/atelier-archive"
                      className="group col-span-2 block aspect-[16/10] overflow-hidden bg-[#221F1C]"
                    >
                      <img
                        src={archiveImages[0]}
                        alt="Rian Fernandez Atelier Archive 1"
                        className="h-full w-full object-cover object-top transition-transform duration-700 group-hover:scale-105"
                      />
                    </Link>
                    {archiveImages.slice(1, 3).map((src, idx) => (
                      <Link
                        key={`archive-visual-${idx + 1}`}
                        to="/atelier-archive"
                        className="group block aspect-[3/4] overflow-hidden bg-[#221F1C]"
                      >
                        <img
                          src={src}
                          alt={`Rian Fernandez Atelier Archive ${idx + 2}`}
                          className="h-full w-full object-cover object-top transition-transform duration-700 group-hover:scale-105"
                        />
                      </Link>
                    ))}
                  </div>

                  <div className="divide-y divide-[#FFFFFF]/15 lg:col-span-6">
                    {MILESTONES.map((milestone) => (
                      <div key={milestone.year} className="py-5 first:pt-0 last:pb-0">
                        <div className="flex items-baseline justify-between gap-4">
                          <span className="text-[11px] font-medium uppercase tracking-[0.24em] text-[#C9B28A]">
                            {milestone.year}
                          </span>
                          <span className="text-[10px] uppercase tracking-[0.2em] text-[#FFFFFF]/60">
                            {milestone.location}
                          </span>
                        </div>
                        <h3 className="mt-1.5 font-editorial text-2xl font-normal text-[#FFFFFF]">
                          {milestone.title}
                        </h3>
                        <p className="mt-1 text-xs font-medium text-[#EDE6DC]">
                          {milestone.subtitle}
                        </p>
                        <p className="mt-2 text-xs leading-relaxed text-[#FFFFFF]/75">
                          {milestone.description}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </section>
          </div>
        );
      })()}

      {/* 4. PRIVATE CONSULTATIONS BAND (Centered Editorial Band, zero "appointment" redundancy) */}
      <section className="border-t border-[#161412]/10 bg-[#F6F5F3] px-6 py-20 text-center lg:py-24">
        <p className="text-[10px] font-medium uppercase tracking-[0.3em] text-[#7D633A]">
          Private Consultations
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
          Request a Consultation
        </Link>
      </section>
    </main>
  );
}
