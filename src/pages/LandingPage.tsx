import React, { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { MILESTONES, formatPrice, getCreationSlug } from "@/data/collections";
import { useAtelier } from "@/context/AtelierContext";

export default function LandingPage() {
  const { creations, landingConfig, currency } = useAtelier();
  const rtwScrollRef = useRef<HTMLDivElement>(null);
  const bridalScrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (window.innerWidth >= 768) return;
    [rtwScrollRef.current, bridalScrollRef.current].forEach((el) => {
      if (el && el.scrollWidth > el.clientWidth) {
        el.scrollLeft = (el.scrollWidth - el.clientWidth) / 2;
      }
    });
  }, []);

  const scrollToSection = (id: string) => {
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

      {/* 2. DISTINCT EDITORIAL CATEGORY SECTIONS */}
      {(() => {
        const rtwItems = creations.filter((c) => c.line === "rtw");
        const coutureItems = creations.filter((c) => c.line === "couture");
        const bridalItems = creations.filter((c) => c.line === "bridal");
        const archiveItems = creations.filter((c) => c.line === "archive");

        const rtwCards = [0, 1, 2].map((idx) => {
          const match = rtwItems[idx];
          if (match) {
            return {
              key: match.id,
              image: match.image,
              title: match.title,
              subtitle: match.subtitle,
              priceUSD: match.priceUSD,
              to: `/ready-to-wear/${getCreationSlug(match)}`,
              pos: match.imagePosition || "object-top",
            };
          }
          return {
            key: `rtw-fallback-${idx}`,
            image:
              landingConfig.showcaseImages?.rtw?.[idx] ||
              "/images/hero-couture.jpg",
            title: "Seasonal Capsule Look",
            subtitle: "Ready-to-wear atelier silhouette",
            priceUSD: undefined,
            to: "/ready-to-wear",
            pos: "object-top",
          };
        });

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
            pos: "object-top",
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

        const archiveCards = [0, 1, 2].map((idx) => {
          const match = archiveItems[idx];
          if (match) {
            return {
              key: match.id,
              image: match.image,
              title: match.title,
              subtitle: match.subtitle,
              meta: match.collection || "Archival Piece",
              to: `/atelier-archive/${getCreationSlug(match)}`,
              pos: match.imagePosition || "object-top",
            };
          }
          const fallbackLabels = [
            {
              title: "Past Couture Study",
              subtitle: "Preserved silhouette from earlier salon presentations",
              meta: "Atelier Vault",
            },
            {
              title: "Archival Bridal Edition",
              subtitle: "Heirloom lace & hand-beaded gown study",
              meta: "Bridal Archive",
            },
            {
              title: "Capsule Presentation",
              subtitle: "Rare studio piece from the house collection",
              meta: "House Archive",
            },
          ];
          const fallback = fallbackLabels[idx];
          const defaultImgs = [
            "/images/hero-couture.jpg",
            "/images/bridal-editorial.jpg",
            "/images/pageant-crown.jpg",
          ];
          return {
            key: `archive-fallback-${idx}`,
            image:
              landingConfig.showcaseImages?.archive?.[idx] || defaultImgs[idx],
            title: fallback.title,
            subtitle: fallback.subtitle,
            meta: fallback.meta,
            to: "/atelier-archive",
            pos: "object-top",
          };
        });

        return (
          <div>
            {/* 3A. READY-TO-WEAR — Viewport-Fitted 3-Column Curated Lookbook */}
            <section
              id="landing-rtw"
              className="scroll-mt-20 bg-[#FFFFFF] px-4 py-12 sm:px-8 md:flex md:min-h-[calc(100svh-5rem)] md:flex-col md:justify-center md:py-6 lg:px-10 lg:py-8"
            >
              <div className="mx-auto w-full max-w-[1600px] md:max-w-[min(1600px,calc((100svh-17.75rem)*2))]">
                <div className="mb-6 flex flex-col items-center text-center md:mb-6">
                  <p className="text-[10px] font-medium uppercase tracking-[0.3em] text-[#7D633A]">
                    Seasonal Capsule
                  </p>
                  <h2 className="mt-1.5 font-editorial text-3xl font-normal text-[#161412] sm:text-4xl lg:text-5xl">
                    Ready-to-Wear
                  </h2>
                  <p className="mt-2 max-w-md text-xs text-[#4A443E] sm:text-sm">
                    Architectural day-to-evening silhouettes crafted in limited
                    atelier runs for immediate acquisition.
                  </p>
                </div>

                <div
                  ref={rtwScrollRef}
                  className="-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-[16vw] pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:-mx-8 md:mx-0 md:grid md:grid-cols-3 md:gap-5 md:overflow-visible md:px-0 md:pb-0"
                >
                  {rtwCards.map((item) => (
                    <Link
                      key={item.key}
                      to={item.to}
                      className="group block w-[68vw] shrink-0 snap-center sm:w-[54vw] md:w-auto"
                    >
                      <div className="aspect-[2/3] overflow-hidden bg-[#F6F5F3]">
                        <img
                          src={item.image}
                          alt={item.title}
                          className={`h-full w-full object-cover transition-transform duration-700 group-hover:scale-105 ${item.pos}`}
                        />
                      </div>
                      <div className="mt-3 flex items-baseline justify-between gap-4">
                        <div>
                          <h3 className="font-editorial text-lg text-[#161412] transition-colors group-hover:text-[#7D633A] lg:text-xl">
                            {item.title}
                          </h3>
                          <p className="mt-0.5 line-clamp-1 text-xs text-[#4A443E]">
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

                <div className="mt-6 text-center md:mt-7">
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

            {/* 3B. HAUTE COUTURE — Viewport-Fitted Asymmetric Flagship Split on Warm Stone */}
            <section
              id="landing-couture"
              className="scroll-mt-20 border-t border-[#161412]/10 bg-[#F6F5F3] px-4 py-12 sm:px-8 md:flex md:min-h-[calc(100svh-5rem)] md:flex-col md:justify-center md:py-6 lg:px-10 lg:py-8"
            >
              <div className="mx-auto grid w-full max-w-[1600px] grid-cols-1 items-center gap-8 lg:max-w-[min(1600px,calc((100svh-10.75rem)*2.66))] lg:grid-cols-12 lg:gap-10">
                <div className="lg:col-span-3">
                  <p className="text-[10px] font-medium uppercase tracking-[0.3em] text-[#7D633A]">
                    Flagship Salon · By Commission
                  </p>
                  <h2 className="mt-2.5 font-editorial text-3xl font-normal text-[#161412] sm:text-4xl lg:text-5xl">
                    Haute Couture
                  </h2>
                  <p className="mt-3 text-xs leading-relaxed text-[#4A443E] sm:text-sm">
                    One-of-one sculptural eveningwear draped, hand-beaded, and
                    finished over hundreds of atelier hours in Manila and
                    Alcala.
                  </p>
                  <Link
                    to="/haute-couture"
                    className="mt-6 inline-block border-b border-[#161412] pb-1 text-[10px] uppercase tracking-[0.26em] text-[#161412] transition-colors hover:border-[#7D633A] hover:text-[#7D633A]"
                  >
                    {coutureItems.length > 0
                      ? `View All ${coutureItems.length} Haute Couture ${
                          coutureItems.length === 1 ? "Look" : "Looks"
                        }`
                      : "Explore Haute Couture"}
                  </Link>
                </div>

                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-4 lg:col-span-9">
                  {coutureCards.map((item, idx) => (
                    <Link
                      key={item.key}
                      to={item.to}
                      className={`group relative block aspect-[2/3] overflow-hidden bg-[#EAE7E1] ${
                        idx === 0 ? "col-span-2 aspect-[4/5] sm:col-span-1 sm:aspect-[2/3]" : ""
                      }`}
                    >
                      <img
                        src={item.image}
                        alt={item.title}
                        className={`h-full w-full object-cover transition-transform duration-700 group-hover:scale-105 ${item.pos}`}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#161412]/80 via-[#161412]/15 to-transparent" />
                      <div className="absolute inset-x-0 bottom-0 p-4 text-[#FFFFFF] lg:p-5">
                        <p className="font-editorial text-lg font-normal lg:text-xl">
                          {item.title}
                        </p>
                        <p className="mt-0.5 line-clamp-2 text-[11px] text-[#EDE6DC]">
                          {item.subtitle}
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            </section>

            {/* 3C. BRIDAL COUTURE — Viewport-Fitted Staggered 3-Column Triptych */}
            <section
              id="landing-bridal"
              className="scroll-mt-20 border-t border-[#161412]/10 bg-[#FFFFFF] px-4 py-12 sm:px-8 md:flex md:min-h-[calc(100svh-5rem)] md:flex-col md:justify-center md:py-6 lg:px-10 lg:py-8"
            >
              <div className="mx-auto w-full max-w-[1600px] md:max-w-[min(1600px,calc((100svh-19.25rem)*2))]">
                <div className="mb-6 flex flex-col items-center text-center md:mb-6">
                  <p className="text-[10px] font-medium uppercase tracking-[0.3em] text-[#7D633A]">
                    Bespoke Bridal
                  </p>
                  <h2 className="mt-1.5 font-editorial text-3xl font-normal text-[#161412] sm:text-4xl lg:text-5xl">
                    Bridal Couture
                  </h2>
                  <p className="mt-2 max-w-md font-editorial text-sm italic text-[#4A443E] sm:text-base">
                    Sculpted silhouettes, cathedral trains, and heirloom lace.
                  </p>
                </div>

                <div
                  ref={bridalScrollRef}
                  className="-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-[16vw] pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:-mx-8 md:mx-0 md:grid md:grid-cols-3 md:items-start md:gap-5 md:overflow-visible md:px-0 md:pb-0"
                >
                  {bridalCards.map((item, idx) => (
                    <Link
                      key={item.key}
                      to={item.to}
                      className={`group block w-[68vw] shrink-0 snap-center sm:w-[54vw] md:w-auto ${
                        idx === 1 ? "md:mt-6" : ""
                      }`}
                    >
                      <div className="aspect-[2/3] overflow-hidden bg-[#F6F5F3]">
                        <img
                          src={item.image}
                          alt={item.title}
                          className={`h-full w-full object-cover transition-transform duration-700 group-hover:scale-105 ${item.pos}`}
                        />
                      </div>
                      <div className="mt-3 flex items-baseline justify-between gap-4">
                        <div>
                          <h3 className="font-editorial text-lg text-[#161412] transition-colors group-hover:text-[#7D633A] lg:text-xl">
                            {item.title}
                          </h3>
                          <p className="mt-0.5 line-clamp-1 text-xs text-[#4A443E]">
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

                <div className="mt-6 text-center md:mt-7">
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

            {/* 3D. ATELIER ARCHIVE — Mirrored Asymmetric Split on Warm Stone (Text Right) */}
            <section
              id="landing-archive"
              className="scroll-mt-20 border-t border-[#161412]/10 bg-[#F6F5F3] px-4 py-12 sm:px-8 md:flex md:min-h-[calc(100svh-5rem)] md:flex-col md:justify-center md:py-6 lg:px-10 lg:py-8"
            >
              <div className="mx-auto grid w-full max-w-[1600px] grid-cols-1 items-center gap-8 lg:max-w-[min(1600px,calc((100svh-10.75rem)*2.66))] lg:grid-cols-12 lg:gap-10">
                <div className="lg:order-2 lg:col-span-3">
                  <p className="text-[10px] font-medium uppercase tracking-[0.3em] text-[#7D633A]">
                    Past Collections &amp; Archival Studies
                  </p>
                  <h2 className="mt-2.5 font-editorial text-3xl font-normal text-[#161412] sm:text-4xl lg:text-5xl">
                    Atelier Archive
                  </h2>
                  <p className="mt-3 text-xs leading-relaxed text-[#4A443E] sm:text-sm">
                    Past-season couture, bespoke bridal studies, and rare
                    atelier pieces preserved from earlier presentations.
                  </p>
                  <Link
                    to="/atelier-archive"
                    className="mt-6 inline-block border-b border-[#161412] pb-1 text-[10px] uppercase tracking-[0.26em] text-[#161412] transition-colors hover:border-[#7D633A] hover:text-[#7D633A]"
                  >
                    {archiveItems.length > 0
                      ? `View All ${archiveItems.length} Atelier Archive ${
                          archiveItems.length === 1 ? "Look" : "Looks"
                        }`
                      : "Explore Atelier Archive"}
                  </Link>
                </div>

                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-4 lg:order-1 lg:col-span-9">
                  {archiveCards.map((item, idx) => (
                    <Link
                      key={item.key}
                      to={item.to}
                      className={`group relative block aspect-[2/3] overflow-hidden bg-[#EAE7E1] ${
                        idx === 0 ? "col-span-2 aspect-[4/5] sm:col-span-1 sm:aspect-[2/3]" : ""
                      }`}
                    >
                      <img
                        src={item.image}
                        alt={item.title}
                        className={`h-full w-full object-cover transition-transform duration-700 group-hover:scale-105 ${item.pos}`}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#161412]/80 via-[#161412]/15 to-transparent" />
                      <div className="absolute inset-x-0 bottom-0 p-4 text-[#FFFFFF] lg:p-5">
                        <p className="font-editorial text-lg font-normal lg:text-xl">
                          {item.title}
                        </p>
                        <p className="mt-0.5 line-clamp-2 text-[11px] text-[#EDE6DC]">
                          {item.subtitle}
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            </section>

            {/* 3E. CROWNED ATELIER — Dark Heritage & Milestones Contrast Band */}
            <section
              id="landing-crowned"
              className="scroll-mt-20 bg-[#161412] px-4 py-12 text-[#FFFFFF] sm:px-8 md:flex md:min-h-[calc(100svh-5rem)] md:flex-col md:justify-center md:py-6 lg:px-10 lg:py-8"
            >
              <div className="mx-auto w-full max-w-[1600px]">
                <div className="mb-6 flex flex-col justify-between gap-3 border-b border-[#FFFFFF]/15 pb-4 sm:flex-row sm:items-end lg:mb-8">
                  <div>
                    <p className="text-[10px] font-medium uppercase tracking-[0.3em] text-[#C9B28A]">
                      House Heritage · Since 2012
                    </p>
                    <h2 className="mt-1.5 font-editorial text-3xl font-normal text-[#FFFFFF] sm:text-4xl lg:text-5xl">
                      Crowned Atelier
                    </h2>
                  </div>
                  <Link
                    to="/crowned-couture"
                    className="self-start border-b border-[#FFFFFF]/70 pb-1 text-[10px] uppercase tracking-[0.26em] text-[#FFFFFF] transition-colors hover:border-[#C9B28A] hover:text-[#C9B28A] sm:self-auto"
                  >
                    Explore Crowned Atelier
                  </Link>
                </div>

                <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-10">
                  <div className="grid grid-cols-3 gap-2 sm:gap-3 lg:col-span-7 lg:items-start">
                    {[
                      landingConfig.showcaseImages?.crowned?.[0] ||
                        landingConfig.crownCoverImage ||
                        "/images/pageant-crown.jpg",
                      landingConfig.showcaseImages?.crowned?.[1] ||
                        "/images/hero-couture.jpg",
                      landingConfig.showcaseImages?.crowned?.[2] ||
                        "/images/bridal-editorial.jpg",
                    ].map((src, idx) => (
                      <Link
                        key={`crowned-visual-${idx}`}
                        to="/crowned-couture"
                        className={`group block aspect-[2/3] overflow-hidden bg-[#221F1C] ${
                          idx === 1 ? "mt-3 sm:mt-6" : ""
                        }`}
                      >
                        <img
                          src={src}
                          alt={`Rian Fernandez Crowned Atelier ${idx + 1}`}
                          className="h-full w-full object-cover object-top transition-transform duration-700 group-hover:scale-105"
                        />
                      </Link>
                    ))}
                  </div>

                  <div className="divide-y divide-[#FFFFFF]/15 lg:col-span-5">
                    {MILESTONES.map((milestone) => (
                      <div key={milestone.year} className="py-4 first:pt-0 last:pb-0">
                        <div className="flex items-baseline justify-between gap-4">
                          <span className="text-[11px] font-medium uppercase tracking-[0.24em] text-[#C9B28A]">
                            {milestone.year}
                          </span>
                          <span className="text-[10px] uppercase tracking-[0.2em] text-[#FFFFFF]/60">
                            {milestone.location}
                          </span>
                        </div>
                        <h3 className="mt-1 font-editorial text-xl font-normal text-[#FFFFFF] lg:text-2xl">
                          {milestone.title}
                        </h3>
                        <p className="mt-0.5 text-xs font-medium text-[#EDE6DC]">
                          {milestone.subtitle}
                        </p>
                        <p className="mt-1.5 text-xs leading-relaxed text-[#FFFFFF]/75">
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
