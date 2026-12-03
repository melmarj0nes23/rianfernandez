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
  line: LineCategory | "archive";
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
  const [macroZoom, setMacroZoom] = useState(false);
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  const [activeAngleIdx, setActiveAngleIdx] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  useEffect(() => {
    setActiveAngleIdx(0);
    setMacroZoom(false);
    setLightboxOpen(false);
  }, [slug]);

  const creation = creations.find((c) => {
    if (line !== "archive" && c.line !== line) return false;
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
    .slice(0, 3);

  const handleBookConsultation = () => {
    if (!isSavedToFitting) {
      toggleFitting(creation);
    }
    navigate("/book-an-appointment");
  };

  return (
    <main className="mx-auto max-w-7xl px-6 py-10 lg:px-12 lg:py-16">
      {/* Breadcrumbs */}
      <nav
        aria-label="Breadcrumb"
        className="mb-8 flex flex-wrap items-center gap-2 text-[11px] uppercase tracking-[0.2em] text-[#4A443E]"
      >
        <Link to="/" className="hover:text-[#161412]">
          Home
        </Link>
        <span>/</span>
        <Link to={basePath} className="hover:text-[#161412]">
          {sectionLabel}
        </Link>
        <span>/</span>
        <span className="text-[#161412]">{creation.title}</span>
      </nav>

      {/* Editorial 2-Column PDP */}
      <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
        {/* Left: Multi-Angle Gallery (Front / Side / Back / Detail) */}
        <div className="lg:col-span-6">
          <div className="flex flex-col-reverse gap-4 sm:flex-row">
            {angles.length > 1 && (
              <div className="flex flex-row gap-2.5 overflow-x-auto sm:w-20 sm:shrink-0 sm:flex-col">
                {angles.map((angle, idx) => (
                  <button
                    key={angle.label}
                    type="button"
                    onClick={() => {
                      setActiveAngleIdx(idx);
                      setMacroZoom(false);
                    }}
                    className={`group flex flex-col items-center border p-1 transition-colors ${
                      activeAngleIdx === idx
                        ? "border-[#161412]"
                        : "border-[#161412]/15 opacity-70 hover:opacity-100"
                    }`}
                  >
                    <img
                      src={angle.url}
                      alt={`${creation.title} — ${angle.label}`}
                      className="h-20 w-14 object-cover object-top bg-[#F3EFEA]"
                    />
                    <span className="mt-1 text-[9px] uppercase tracking-[0.18em] text-[#4A443E]">
                      {angle.label}
                    </span>
                  </button>
                ))}
              </div>
            )}

            <div className="relative flex-1 aspect-[3/4] overflow-hidden bg-[#F3EFEA]">
              <img
                src={currentImage}
                alt={`${creation.title} — ${angles[activeAngleIdx]?.label || "Front"}`}
                onClick={() => setMacroZoom(!macroZoom)}
                className={`h-full w-full cursor-zoom-in object-cover transition-transform duration-700 ${
                  creation.imagePosition || "object-center"
                } ${macroZoom ? "scale-150 cursor-zoom-out" : "scale-100"}`}
              />
              <div className="absolute bottom-4 left-4 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setMacroZoom(!macroZoom)}
                  className="min-h-[40px] border border-[#FAF8F5]/50 bg-[#161412]/75 px-4 py-2 text-[10px] uppercase tracking-[0.22em] text-[#FAF8F5] backdrop-blur-xs"
                >
                  {macroZoom ? "Reset View" : "Inspect Beadwork"}
                </button>
                <button
                  type="button"
                  onClick={() => setLightboxOpen(true)}
                  className="min-h-[40px] border border-[#FAF8F5]/50 bg-[#161412]/75 px-4 py-2 text-[10px] uppercase tracking-[0.22em] text-[#FAF8F5] backdrop-blur-xs"
                >
                  Fullscreen ↗
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Craftsmanship, Sizing & Acquisition / Consultation */}
        <div className="flex flex-col justify-between lg:col-span-6 lg:pl-6">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.28em] text-[#7D633A]">
              {creation.collection} · {creation.seasonYear}
            </p>
            <h1 className="mt-2 font-editorial text-4xl font-normal text-[#161412] sm:text-5xl">
              {creation.title}
            </h1>
            <p className="mt-2 font-editorial text-xl italic text-[#4A443E]">
              {creation.subtitle}
            </p>

            {/* Price or By Inquiry */}
            <div className="mt-6 flex items-baseline justify-between border-y border-[#161412]/12 py-4">
              <span className="text-[11px] uppercase tracking-[0.22em] text-[#4A443E]">
                {creation.priceUSD && creation.priceUSD > 0
                  ? "Atelier Price"
                  : "Availability"}
              </span>
              <span className="font-editorial text-2xl text-[#161412]">
                {creation.priceUSD && creation.priceUSD > 0
                  ? formatPrice(creation.priceUSD, currency)
                  : "By Private Inquiry"}
              </span>
            </div>

            {/* Savoir-Faire */}
            <div className="mt-6 space-y-5">
              <div>
                <h2 className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#4A443E]">
                  Savoir-Faire &amp; Craftsmanship
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[#161412]/90">
                  {creation.craftsmanship}
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 border-t border-[#161412]/10 pt-5 sm:grid-cols-2">
                <div>
                  <h3 className="text-[11px] uppercase tracking-[0.2em] text-[#4A443E]">
                    Fabrication
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#161412]">
                    {creation.fabrication}
                  </p>
                </div>
                <div>
                  <h3 className="text-[11px] uppercase tracking-[0.2em] text-[#4A443E]">
                    Atelier Investment
                  </h3>
                  <p className="mt-1 text-xs text-[#161412]">
                    {creation.atelierHours}
                  </p>
                </div>
                {getCreationCut(creation) && (
                  <div>
                    <h3 className="text-[11px] uppercase tracking-[0.2em] text-[#4A443E]">
                      Silhouette Cut
                    </h3>
                    <Link
                      to={`${basePath}?cut=${encodeURIComponent(
                        getCreationCut(creation)!
                      )}`}
                      className="mt-1 inline-block text-xs text-[#161412] underline decoration-[#7D633A]/50 underline-offset-4 hover:text-[#7D633A]"
                    >
                      {getCreationCut(creation)}
                    </Link>
                  </div>
                )}
              </div>
            </div>

            {/* Size Selector + Size Guide for RTW */}
            {isRTW && creation.sizes && (
              <div className="mt-7 border-t border-[#161412]/10 pt-6">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] uppercase tracking-[0.22em] text-[#4A443E]">
                    Select Size
                  </span>
                  <button
                    type="button"
                    onClick={() => setSizeGuideOpen(true)}
                    className="text-[11px] uppercase tracking-[0.18em] text-[#161412] underline underline-offset-4 hover:text-[#7D633A]"
                  >
                    Size Guide
                  </button>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  {creation.sizes.map((size) => (
                    <button
                      key={size}
                      type="button"
                      onClick={() => setSelectedSize(size)}
                      className={`min-h-[42px] border px-4 py-2 text-xs tracking-[0.14em] transition-colors ${
                        selectedSize === size
                          ? "border-[#161412] bg-[#161412] text-[#FAF8F5]"
                          : "border-[#161412]/25 text-[#161412] hover:border-[#7D633A]"
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Lead Time & Delivery Reassurance */}
            <div className="mt-6 border border-[#161412]/10 bg-[#F3EFEA] p-4 text-xs leading-relaxed text-[#4A443E]">
              {isRTW
                ? "Crafted to order in our Pangasinan & Manila workrooms. Insured local and international courier dispatch within 14–21 business days."
                : "Created exclusively through private consultation in Makati, Alcala Pangasinan, or virtually. Allow 8–16 weeks for bespoke atelier handwork."}
            </div>
          </div>

          {/* Primary CTAs */}
          <div className="mt-8 space-y-3">
            {isRTW ? (
              <>
                <button
                  type="button"
                  onClick={() => acquireRTW(creation, selectedSize)}
                  className="w-full bg-[#161412] py-4 text-xs uppercase tracking-[0.24em] text-[#FAF8F5] transition-colors hover:bg-[#7D633A]"
                >
                  Acquire Piece — Add to Atelier Bag
                </button>
                <button
                  type="button"
                  onClick={handleBookConsultation}
                  className="w-full border border-[#161412]/30 py-3.5 text-xs uppercase tracking-[0.22em] text-[#161412] transition-colors hover:border-[#161412]"
                >
                  Request Made-to-Measure Fitting
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={handleBookConsultation}
                  className="w-full bg-[#161412] py-4 text-xs uppercase tracking-[0.24em] text-[#FAF8F5] transition-colors hover:bg-[#7D633A]"
                >
                  Request Private Consultation
                </button>
                <button
                  type="button"
                  onClick={() => toggleFitting(creation)}
                  className={`w-full border py-3.5 text-xs uppercase tracking-[0.22em] transition-colors ${
                    isSavedToFitting
                      ? "border-[#7D633A] bg-[#F3EFEA] text-[#161412]"
                      : "border-[#161412]/30 text-[#161412] hover:border-[#161412]"
                  }`}
                >
                  {isSavedToFitting
                    ? "Saved in Fitting Selection ✓"
                    : "Save to Fitting Selection"}
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Related Creations */}
      {related.length > 0 && (
        <section className="mt-24 border-t border-[#161412]/10 pt-14">
          <p className="text-[11px] uppercase tracking-[0.28em] text-[#7D633A]">
            Continue Exploring
          </p>
          <h2 className="mt-2 font-editorial text-3xl text-[#161412]">
            From the {sectionLabel} Collection
          </h2>
          <div className="mt-8 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((item) => (
              <Link
                key={item.id}
                to={`${basePath}/${getCreationSlug(item)}`}
                className="group block"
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
                <h3 className="mt-4 font-editorial text-2xl text-[#161412]">
                  {item.title}
                </h3>
                <p className="mt-1 text-xs text-[#4A443E]">{item.subtitle}</p>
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
            className="w-full max-w-lg border border-[#161412]/20 bg-[#FAF8F5] p-7 shadow-2xl sm:p-9"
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
            className="flex w-full max-w-5xl items-center justify-between pb-4 text-[#FAF8F5]"
            onClick={(e) => e.stopPropagation()}
          >
            <p className="text-[11px] uppercase tracking-[0.24em] text-[#EDE6DC]">
              {creation.title} — {angles[activeAngleIdx]?.label || "Front"} (
              {activeAngleIdx + 1}/{angles.length})
            </p>
            <button
              type="button"
              onClick={() => setLightboxOpen(false)}
              className="min-h-[40px] px-3 text-xs uppercase tracking-[0.22em] text-[#FAF8F5] hover:text-[#EDE6DC]"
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
                className="absolute left-2 z-10 flex h-11 w-11 items-center justify-center border border-[#FAF8F5]/40 bg-[#161412]/60 text-sm text-[#FAF8F5] hover:border-[#FAF8F5]"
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
                className="absolute right-2 z-10 flex h-11 w-11 items-center justify-center border border-[#FAF8F5]/40 bg-[#161412]/60 text-sm text-[#FAF8F5] hover:border-[#FAF8F5]"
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
