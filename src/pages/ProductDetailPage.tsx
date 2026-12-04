import React, { useState, useEffect } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  LineCategory,
  formatPrice,
  getCreationSlug,
  getCreationCut,
} from "@/data/collections";
import { useAtelier } from "@/context/AtelierContext";

interface ProductDetailPageProps {
  line: LineCategory | "all";
  basePath: string;
  sectionLabel: string;
}

export default function ProductDetailPage({
  line,
  basePath,
  sectionLabel,
}: ProductDetailPageProps) {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const {
    creations,
    currency,
    fittingItems,
    toggleFitting,
    acquireRTW,
  } = useAtelier();

  const [selectedSize, setSelectedSize] = useState("S");
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  const [activeAngleIdx, setActiveAngleIdx] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [descOpen, setDescOpen] = useState(true);
  const [careOpen, setCareOpen] = useState(false);

  useEffect(() => {
    setActiveAngleIdx(0);
    setLightboxOpen(false);
    setDescOpen(true);
    setCareOpen(false);
  }, [slug]);

  const creation = creations.find((c) => {
    if (line !== "all" && c.line !== line) return false;
    return getCreationSlug(c) === slug;
  });

  useEffect(() => {
    if (creation) {
      document.title = `${creation.title} | Rian Fernandez Atelier`;
    }
    return () => {
      document.title =
        "Rian Fernandez Atelier | Haute Couture, Bridal & Ready-to-Wear";
    };
  }, [creation]);

  if (!creation) {
    return (
      <main className="mx-auto max-w-3xl px-6 py-24 text-center">
        <p className="text-[11px] font-medium uppercase tracking-[0.3em] text-[#7D633A]">
          {sectionLabel}
        </p>
        <h1 className="mt-3 font-editorial text-4xl font-normal text-[#161412] sm:text-5xl">
          Creation Not Found
        </h1>
        <p className="mt-4 text-sm leading-relaxed text-[#4A443E]">
          This piece may have been archived or moved to a private collection.
        </p>
        <Link
          to={basePath}
          className="mt-8 inline-block border-b border-[#161412] pb-1 text-xs uppercase tracking-[0.24em] text-[#161412] hover:text-[#7D633A]"
        >
          Return to {sectionLabel}
        </Link>
      </main>
    );
  }

  const isRTW = creation.line === "rtw";
  const isSavedToFitting = fittingItems.some((i) => i.id === creation.id);
  const angles = [
    { label: "Front", url: creation.image },
    ...(creation.sideImage ? [{ label: "Side", url: creation.sideImage }] : []),
    ...(creation.backImage ? [{ label: "Back", url: creation.backImage }] : []),
    ...(creation.detailImage
      ? [{ label: "Detail", url: creation.detailImage }]
      : []),
  ];
  const currentImage = angles[activeAngleIdx]?.url || creation.image;

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxOpen(false);
      if (e.key === "ArrowRight" && angles.length > 1) {
        setActiveAngleIdx((prev) => (prev + 1) % angles.length);
      }
      if (e.key === "ArrowLeft" && angles.length > 1) {
        setActiveAngleIdx((prev) => (prev - 1 + angles.length) % angles.length);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightboxOpen, angles.length]);
  const related = creations
    .filter((c) => c.id !== creation.id && c.line === creation.line)
    .slice(0, 4);

  const handleBookConsultation = () => {
    if (!isSavedToFitting) {
      toggleFitting(creation);
    }
    navigate("/book-an-appointment");
  };

  return (
    <main className="w-full px-3 pt-4 pb-16 sm:px-6 lg:px-8 lg:pb-24">
      {/* Editorial 2-Column PDP (58% 2x2 Gallery / 42% Sticky Details) */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-8 xl:gap-12">
        {/* Left (~58%): 2x2 Editorial Photo Grid on Desktop, Single + Thumbs on Mobile */}
        <div className="lg:col-span-7">
          {/* Desktop / Tablet 2x2 Grid */}
          <div
            className={`hidden sm:grid gap-1.5 ${
              angles.length > 1 ? "grid-cols-2" : "grid-cols-1 max-w-2xl mx-auto"
            }`}
          >
            {angles.map((angle, idx) => (
              <button
                key={`${angle.label}-${idx}`}
                type="button"
                onClick={() => {
                  setActiveAngleIdx(idx);
                  setLightboxOpen(true);
                }}
                aria-label={`Inspect ${creation.title} — ${angle.label}`}
                className="group relative aspect-[2/3] w-full overflow-hidden bg-[#F6F5F3] cursor-zoom-in"
              >
                <img
                  src={angle.url}
                  alt={`${creation.title} — ${angle.label}`}
                  loading={idx === 0 ? "eager" : "lazy"}
                  decoding={idx === 0 ? "sync" : "async"}
                  fetchPriority={idx === 0 ? "high" : "auto"}
                  className={`h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03] ${
                    idx === 0 ? creation.imagePosition || "object-top" : "object-top"
                  }`}
                />
              </button>
            ))}
          </div>

          {/* Mobile Single View + Angle Selector */}
          <div className="sm:hidden">
            <button
              type="button"
              onClick={() => setLightboxOpen(true)}
              aria-label={`Fullscreen ${creation.title}`}
              className="relative block aspect-[2/3] w-full overflow-hidden bg-[#F6F5F3]"
            >
              <img
                src={currentImage}
                alt={`${creation.title} — ${angles[activeAngleIdx]?.label || "Front"}`}
                fetchPriority="high"
                decoding="sync"
                className={`h-full w-full object-cover ${
                  activeAngleIdx === 0
                    ? creation.imagePosition || "object-top"
                    : "object-top"
                }`}
              />
            </button>
            {angles.length > 1 && (
              <div className="mt-2 grid grid-cols-4 gap-1.5">
                {angles.map((angle, idx) => (
                  <button
                    key={`${angle.label}-${idx}`}
                    type="button"
                    onClick={() => setActiveAngleIdx(idx)}
                    className={`aspect-[2/3] overflow-hidden border transition-opacity ${
                      activeAngleIdx === idx
                        ? "border-[#161412] opacity-100"
                        : "border-transparent opacity-60"
                    }`}
                  >
                    <img
                      src={angle.url}
                      alt={angle.label}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover object-top"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right (~42%): Sticky Editorial Details Column */}
        <div className="lg:col-span-5 lg:sticky lg:top-28 lg:self-start lg:px-8 lg:py-8 xl:px-12">
          <div className="mx-auto max-w-lg">
            <div className="text-center">
            <p className="text-[10px] font-medium uppercase tracking-[0.26em] text-[#7D633A]">
              {creation.collection} · {creation.seasonYear}
            </p>
            <h1 className="mt-2 font-editorial text-3xl font-normal leading-tight text-[#161412] sm:text-4xl">
              {creation.title}
            </h1>
            <p className="mt-2 text-xs font-medium uppercase tracking-[0.2em] text-[#4A443E]">
              {creation.priceUSD && creation.priceUSD > 0
                ? formatPrice(creation.priceUSD, currency)
                : "By Private Inquiry"}
            </p>
          </div>

          {/* Size Selector + Size Guide for RTW */}
          {isRTW && creation.sizes && (
            <div className="mt-7 border-t border-[#161412]/12 pt-5">
              <div className="flex items-center justify-between">
                <span className="text-[10px] uppercase tracking-[0.22em] text-[#4A443E]">
                  Size
                </span>
                <button
                  type="button"
                  onClick={() => setSizeGuideOpen(true)}
                  className="text-[10px] uppercase tracking-[0.2em] text-[#161412] underline underline-offset-4 hover:text-[#7D633A]"
                >
                  Size Guide
                </button>
              </div>
              <div className="mt-3 flex flex-wrap justify-center gap-2">
                {creation.sizes.map((size) => (
                  <button
                    key={size}
                    type="button"
                    onClick={() => setSelectedSize(size)}
                    className={`min-h-[38px] px-3.5 py-1.5 text-xs tracking-[0.14em] transition-colors ${
                      selectedSize === size
                        ? "border border-[#161412] bg-[#161412] text-[#FFFFFF]"
                        : "border border-[#161412]/20 text-[#161412] hover:border-[#7D633A]"
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Collapsible Accordions (Product Info First) */}
          <div className="mt-7 divide-y divide-[#161412]/12 border-y border-[#161412]/12">
            {/* Accordion 1: Description & Craftsmanship */}
            <div>
              <button
                type="button"
                onClick={() => setDescOpen(!descOpen)}
                className="flex w-full items-center justify-between py-4 text-left text-[11px] font-medium uppercase tracking-[0.22em] text-[#161412]"
              >
                <span>Description &amp; Craftsmanship</span>
                <span className="text-sm font-light">{descOpen ? "−" : "+"}</span>
              </button>
              {descOpen && (
                <div className="pb-5 space-y-4 text-xs leading-relaxed text-[#4A443E]">
                  <p className="font-editorial text-base italic text-[#161412]">
                    {creation.subtitle}
                  </p>
                  <p>{creation.craftsmanship}</p>
                  <ul className="space-y-1.5 pt-1">
                    {creation.fabrication?.trim() && (
                      <li>
                        <span className="text-[#161412] font-medium">Fabrication:</span>{" "}
                        {creation.fabrication}
                      </li>
                    )}
                    {creation.atelierHours?.trim() && (
                      <li>
                        <span className="text-[#161412] font-medium">Atelier Hours:</span>{" "}
                        {creation.atelierHours}
                      </li>
                    )}
                    <li>
                      <span className="text-[#161412] font-medium">Mood:</span>{" "}
                      {creation.mood}
                    </li>
                    {getCreationCut(creation) && (
                      <li>
                        <span className="text-[#161412] font-medium">Silhouette Cut:</span>{" "}
                        <Link
                          to={`${basePath}?cut=${encodeURIComponent(
                            getCreationCut(creation)!
                          )}`}
                          className="text-[#161412] underline decoration-[#7D633A]/60 underline-offset-4 hover:text-[#7D633A]"
                        >
                          {getCreationCut(creation)}
                        </Link>
                      </li>
                    )}
                  </ul>
                </div>
              )}
            </div>

            {/* Accordion 2: Atelier Care & Dispatch */}
            <div>
              <button
                type="button"
                onClick={() => setCareOpen(!careOpen)}
                className="flex w-full items-center justify-between py-4 text-left text-[11px] font-medium uppercase tracking-[0.22em] text-[#161412]"
              >
                <span>Atelier Care &amp; Dispatch</span>
                <span className="text-sm font-light">{careOpen ? "−" : "+"}</span>
              </button>
              {careOpen && (
                <div className="pb-5 space-y-2 text-xs leading-relaxed text-[#4A443E]">
                  <p>
                    {isRTW
                      ? "Crafted to order in our Pangasinan & Manila workrooms. Insured local and international courier dispatch within 14–21 business days."
                      : "Created exclusively through private consultation in Makati, Alcala Pangasinan, or virtually. Allow 8–16 weeks for bespoke atelier handwork."}
                  </p>
                  {isRTW && (
                    <button
                      type="button"
                      onClick={handleBookConsultation}
                      className="pt-1 text-[10px] uppercase tracking-[0.2em] text-[#161412] underline underline-offset-4 hover:text-[#7D633A]"
                    >
                      Request Made-to-Measure Fitting →
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Primary CTA (Below Product Info) */}
          <div className="mt-7 space-y-3">
            {isRTW ? (
              <button
                type="button"
                onClick={() => acquireRTW(creation, selectedSize)}
                className="w-full bg-[#161412] py-4 text-[11px] uppercase tracking-[0.24em] text-[#FFFFFF] transition-colors hover:bg-[#7D633A]"
              >
                Acquire Piece — Add to Atelier Bag
              </button>
            ) : (
              <button
                type="button"
                onClick={handleBookConsultation}
                className="w-full bg-[#161412] py-4 text-[11px] uppercase tracking-[0.24em] text-[#FFFFFF] transition-colors hover:bg-[#7D633A]"
              >
                Request Private Consultation
              </button>
            )}

            <p className="text-center text-[11px] text-[#6E675F]">
              Can be tailored to your bespoke measurements in our Atelier.
            </p>

            {/* Secondary Underlined Actions */}
            <div className="flex flex-wrap items-center justify-center gap-6 pt-1 text-[10px] uppercase tracking-[0.22em]">
              <a
                href={`https://wa.me/639275642888?text=${encodeURIComponent(
                  `Hello Rian Fernandez Atelier, I would like to inquire about "${creation.title}".`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="uppercase text-[#161412] underline underline-offset-4 hover:text-[#7D633A]"
              >
                SPEAK TO THE ATELIER
              </a>
              <button
                type="button"
                onClick={() => toggleFitting(creation)}
                className="uppercase text-[#161412] underline underline-offset-4 hover:text-[#7D633A]"
              >
                {isSavedToFitting ? "SAVED IN FITTING ✓" : "SAVE TO FITTING"}
              </button>
            </div>
          </div>
          </div>
        </div>
      </div>

      {/* You May Also Like (4-Column Editorial Grid) */}
      {related.length > 0 && (
        <section className="mt-20 border-t border-[#161412]/10 pt-14">
          <h2 className="text-center font-editorial text-3xl font-normal text-[#161412] sm:text-4xl">
            You May Also Like
          </h2>
          <div className="mt-8 grid grid-cols-2 gap-3 lg:grid-cols-4">
            {related.map((item) => (
              <Link
                key={item.id}
                to={`${basePath}/${getCreationSlug(item)}`}
                className="group block text-center"
              >
                <div className="aspect-[2/3] overflow-hidden bg-[#F6F5F3]">
                  <img
                    src={item.image}
                    alt={item.title}
                    loading="lazy"
                    decoding="async"
                    className={`h-full w-full object-cover transition-transform duration-700 group-hover:scale-105 ${
                      item.imagePosition || "object-center"
                    }`}
                  />
                </div>
                <h3 className="mt-3 font-editorial text-xl text-[#161412] sm:text-2xl">
                  {item.title}
                </h3>
                <p className="mt-1 text-[11px] uppercase tracking-[0.18em] text-[#4A443E]">
                  {item.priceUSD && item.priceUSD > 0
                    ? formatPrice(item.priceUSD, currency)
                    : "By Private Inquiry"}
                </p>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* RTW Size Guide Modal */}
      {sizeGuideOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#161412]/55 p-4 backdrop-blur-xs"
          onClick={() => setSizeGuideOpen(false)}
        >
          <div
            className="w-full max-w-lg border border-[#161412]/20 bg-[#FFFFFF] p-7 shadow-2xl sm:p-9"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#161412]/10 pb-4">
              <div>
                <p className="text-[10px] uppercase tracking-[0.26em] text-[#7D633A]">
                  Rian Fernandez Atelier
                </p>
                <h3 className="font-editorial text-3xl text-[#161412]">
                  Size Guide (Inches)
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSizeGuideOpen(false)}
                className="min-h-[40px] px-2 text-xs uppercase tracking-[0.2em] text-[#4A443E] hover:text-[#161412]"
              >
                Close ✕
              </button>
            </div>

            <div className="mt-5 overflow-x-auto">
              <table className="w-full text-left text-xs text-[#161412]">
                <thead>
                  <tr className="border-b border-[#161412]/15 text-[10px] uppercase tracking-[0.2em] text-[#4A443E]">
                    <th className="py-2.5">Size</th>
                    <th className="py-2.5">Bust</th>
                    <th className="py-2.5">Waist</th>
                    <th className="py-2.5">Hips</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#161412]/10">
                  <tr>
                    <td className="py-2.5 font-medium">XS</td>
                    <td className="py-2.5">31.5–32.5&quot;</td>
                    <td className="py-2.5">24–25&quot;</td>
                    <td className="py-2.5">34–35&quot;</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 font-medium">S</td>
                    <td className="py-2.5">33–34&quot;</td>
                    <td className="py-2.5">25.5–26.5&quot;</td>
                    <td className="py-2.5">35.5–36.5&quot;</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 font-medium">M</td>
                    <td className="py-2.5">34.5–36&quot;</td>
                    <td className="py-2.5">27–28.5&quot;</td>
                    <td className="py-2.5">37–38.5&quot;</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 font-medium">L</td>
                    <td className="py-2.5">36.5–38&quot;</td>
                    <td className="py-2.5">29–31&quot;</td>
                    <td className="py-2.5">39–41&quot;</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <p className="mt-5 text-xs leading-relaxed text-[#4A443E]">
              For **Made-to-Measure**, save your exact Bust, Waist, Hips, and
              Hollow-to-Hem in your{" "}
              <Link to="/profile" className="underline text-[#161412]">
                Client Dossier
              </Link>{" "}
              or book a virtual measurement session.
            </p>
          </div>
        </div>
      )}
      {/* Fullscreen Lightbox */}
      {lightboxOpen && (
        <div
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#161412]/95 p-4 backdrop-blur-xs"
          onClick={() => setLightboxOpen(false)}
        >
          <div
            className="flex w-full max-w-5xl items-center justify-between pb-4 text-[#FFFFFF]"
            onClick={(e) => e.stopPropagation()}
          >
            <p className="text-[11px] uppercase tracking-[0.24em] text-[#EDE6DC]">
              {creation.title} — {angles[activeAngleIdx]?.label || "Front"} (
              {activeAngleIdx + 1}/{angles.length})
            </p>
            <button
              type="button"
              onClick={() => setLightboxOpen(false)}
              className="min-h-[40px] px-3 text-xs uppercase tracking-[0.22em] text-[#FFFFFF] hover:text-[#EDE6DC]"
            >
              Close ✕
            </button>
          </div>

          <div
            className="relative flex max-h-[82vh] w-full max-w-5xl items-center justify-center"
            onClick={(e) => e.stopPropagation()}
          >
            {angles.length > 1 && (
              <button
                type="button"
                aria-label="Previous angle"
                onClick={() =>
                  setActiveAngleIdx(
                    (prev) => (prev - 1 + angles.length) % angles.length
                  )
                }
                className="absolute left-2 z-10 flex h-11 w-11 items-center justify-center border border-[#FFFFFF]/40 bg-[#161412]/60 text-sm text-[#FFFFFF] hover:border-[#FFFFFF]"
              >
                ←
              </button>
            )}
            <img
              src={currentImage}
              alt={creation.title}
              className="max-h-[82vh] w-auto max-w-full object-contain"
            />
            {angles.length > 1 && (
              <button
                type="button"
                aria-label="Next angle"
                onClick={() =>
                  setActiveAngleIdx((prev) => (prev + 1) % angles.length)
                }
                className="absolute right-2 z-10 flex h-11 w-11 items-center justify-center border border-[#FFFFFF]/40 bg-[#161412]/60 text-sm text-[#FFFFFF] hover:border-[#FFFFFF]"
              >
                →
              </button>
            )}
          </div>
        </div>
      )}
    </main>
  );
}
