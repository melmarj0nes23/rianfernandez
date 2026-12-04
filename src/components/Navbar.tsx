import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Show } from "@clerk/react";
import { CurrencyCode } from "@/data/collections";
import { useAtelier } from "@/context/AtelierContext";

const NAV_ROUTES = [
  { label: "Haute Couture", to: "/haute-couture", sub: "2026–2027 & Seasonal" },
  { label: "Bridal Couture", to: "/bridal", sub: "Ballgown · A-Line · Trumpet" },
  { label: "Ready-to-Wear", to: "/ready-to-wear", sub: "Capsule Acquisitions" },
  { label: "Atelier Archive", to: "/atelier-archive", sub: "Past Collections & Studies" },
  { label: "Crowned Couture", to: "/crowned-couture", sub: "The Crown & Red Carpet" },
  { label: "The Atelier", to: "/atelier", sub: "Heritage & Savoir-Faire" },
  { label: "Atelier Films", to: "/films", sub: "Runway & Monograph Narratives" },
  { label: "Appointment", to: "/book-an-appointment", sub: "Makati · Alcala · Virtual" },
];

export default function Navbar() {
  const [drawerMenuOpen, setDrawerMenuOpen] = useState(false);
  const { currency, setCurrency, bagItems, fittingItems, openDrawer } =
    useAtelier();

  const bagCount = bagItems.reduce((sum, i) => sum + i.quantity, 0);
  const fittingCount = fittingItems.length;
  const totalSelections = bagCount + fittingCount;

  useEffect(() => {
    if (!drawerMenuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setDrawerMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [drawerMenuOpen]);

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-40 border-b border-[#161412]/10 bg-[#FFFFFF] [transform:translate3d(0,0,0)]">
        <div className="grid h-16 w-full grid-cols-[1fr_auto_1fr] items-center px-4 sm:h-20 sm:px-8 lg:px-12">
          {/* Left: Slide-out Menu Drawer Trigger */}
          <div className="flex items-center justify-self-start">
            <button
              type="button"
              onClick={() => setDrawerMenuOpen(true)}
              className="-ml-2 flex min-h-[44px] min-w-[44px] items-center justify-center gap-2.5 px-2 text-xs uppercase tracking-[0.22em] text-[#161412] transition-colors hover:text-[#7D633A] sm:justify-start"
              aria-label="Open navigation menu"
            >
              <span className="flex flex-col gap-1.5">
                <span className="block h-[1px] w-4 bg-current" />
                <span className="block h-[1px] w-4 bg-current" />
              </span>
              <span className="hidden sm:inline">Menu</span>
            </button>
          </div>

          {/* Center Wordmark + Transparent RF Monogram */}
          <Link to="/" className="flex items-center gap-2 text-center sm:gap-3">
            <img
              src="/images/rf-logo.png"
              alt="RF Monogram"
              className="h-6 w-auto object-contain sm:h-8"
            />
            <div className="flex flex-col items-center text-center">
              <span className="whitespace-nowrap font-editorial text-base tracking-[0.14em] text-[#161412] sm:text-xl sm:tracking-[0.18em] lg:text-2xl lg:tracking-[0.22em]">
                RIAN FERNANDEZ
              </span>
              <span className="text-[9px] uppercase tracking-[0.3em] text-[#7D633A] sm:text-[10px] sm:tracking-[0.34em] lg:text-[11px] lg:tracking-[0.36em]">
                Atelier
              </span>
            </div>
          </Link>

          {/* Right Utilities */}
          <div className="flex items-center justify-self-end gap-2 lg:gap-4">
            <div className="relative hidden shrink-0 items-center sm:flex">
              <select
                aria-label="Select currency"
                value={currency}
                onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
                className="cursor-pointer appearance-none whitespace-nowrap bg-transparent pr-4 text-xs uppercase tracking-[0.12em] text-[#4A443E] outline-none hover:text-[#161412]"
              >
                <option value="USD">USD $</option>
                <option value="PHP">PHP ₱</option>
                <option value="EUR">EUR €</option>
              </select>
              <svg
                className="pointer-events-none absolute right-0 h-3 w-3 text-[#4A443E]"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                aria-hidden="true"
              >
                <path d="m6 9 6 6 6-6" />
              </svg>
            </div>

            <div className="flex items-center gap-0.5">
              <Link
                to="/search"
                aria-label="Search Atelier"
                className="hidden min-h-[40px] min-w-[36px] items-center justify-center p-1 text-[#161412] transition-colors hover:text-[#7D633A] sm:flex"
              >
                <svg
                  width="19"
                  height="19"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.25"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <circle cx="11" cy="11" r="7" />
                  <path d="m20 20-3.5-3.5" />
                </svg>
              </Link>
              <button
                type="button"
                onClick={() =>
                  openDrawer(bagCount > 0 && fittingCount === 0 ? "bag" : "fitting")
                }
                aria-label="Open Atelier Bag and Fitting Selection"
                className="relative flex items-center justify-center p-1 text-[#161412] transition-colors hover:text-[#A6895B]"
              >
                <svg
                  width="22"
                  height="22"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.25"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M6 8h12l1 12H5L6 8Z" />
                  <path d="M9 8V6a3 3 0 0 1 6 0v2" />
                </svg>
                {totalSelections > 0 && (
                  <span className="absolute -right-1 -top-0.5 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-[#161412] px-1 text-[9px] text-[#FFFFFF]">
                    {totalSelections}
                  </span>
                )}
              </button>

              <Show when="signed-out">
                <Link
                  to="/sign-in"
                  aria-label="Client Sign In"
                  className="flex items-center justify-center p-1 text-[#161412] transition-colors hover:text-[#A6895B]"
                >
                  <svg
                    width="21"
                    height="21"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.25"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <circle cx="12" cy="8" r="4" />
                    <path d="M5 20a7 7 0 0 1 14 0" />
                  </svg>
                </Link>
              </Show>
              <Show when="signed-in">
                <Link
                  to="/profile"
                  aria-label="Private Client Dossier"
                  className="relative flex items-center justify-center p-1 text-[#161412] transition-colors hover:text-[#A6895B]"
                >
                  <svg
                    width="21"
                    height="21"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.25"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <circle cx="12" cy="8" r="4" />
                    <path d="M5 20a7 7 0 0 1 14 0" />
                  </svg>
                  <span className="absolute right-1 top-1 h-1.5 w-1.5 rounded-full bg-[#A6895B]" />
                </Link>
              </Show>
            </div>
          </div>
        </div>
      </header>
      <div className="h-16 sm:h-20" aria-hidden="true" />

      {/* Left Slide-Out Navigation Drawer (Michael Cinco Pattern) */}
      {drawerMenuOpen && (
        <div
          className="fixed inset-0 z-50 flex bg-[#161412]/40 backdrop-blur-xs"
          onClick={() => setDrawerMenuOpen(false)}
        >
          <div
            className="flex h-[100dvh] max-h-[100dvh] w-full max-w-sm flex-col bg-[#FFFFFF] p-6 shadow-2xl sm:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex shrink-0 items-center justify-between border-b border-[#161412]/10 pb-4">
              <span className="text-[10px] uppercase tracking-[0.28em] text-[#A6895B]">
                Rian Fernandez Atelier
              </span>
              <button
                type="button"
                onClick={() => setDrawerMenuOpen(false)}
                className="text-[10px] uppercase tracking-[0.22em] text-[#6E675F] hover:text-[#161412]"
              >
                Close ✕
              </button>
            </div>

            <nav className="my-5 flex-1 space-y-3 overflow-y-auto pr-1">
              {NAV_ROUTES.map((route) => (
                <Link
                  key={route.to}
                  to={route.to}
                  onClick={() => setDrawerMenuOpen(false)}
                  className="group block border-b border-[#161412]/8 pb-2.5"
                >
                  <span className="font-editorial text-xl text-[#161412] transition-colors group-hover:text-[#7D633A] sm:text-2xl">
                    {route.label}
                  </span>
                  <span className="mt-0.5 block text-[9px] uppercase tracking-[0.2em] text-[#4A443E] sm:text-[10px]">
                    {route.sub}
                  </span>
                </Link>
              ))}
              <Link
                to="/search"
                onClick={() => setDrawerMenuOpen(false)}
                className="group block border-b border-[#161412]/8 pb-2.5"
              >
                <span className="font-editorial text-xl text-[#161412] transition-colors group-hover:text-[#7D633A] sm:text-2xl">
                  Search
                </span>
                <span className="mt-0.5 block text-[9px] uppercase tracking-[0.2em] text-[#4A443E] sm:text-[10px]">
                  Discover Creations &amp; Films
                </span>
              </Link>
            </nav>

            <div className="flex shrink-0 items-center justify-between border-t border-[#161412]/10 pt-4">
              <span className="text-[10px] uppercase tracking-[0.2em] text-[#6E675F]">
                Philippines · {currency}
              </span>
              <select
                aria-label="Drawer currency"
                value={currency}
                onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
                className="bg-transparent text-[10px] uppercase tracking-[0.2em] text-[#161412] outline-none"
              >
                <option value="USD">USD $</option>
                <option value="PHP">PHP ₱</option>
                <option value="EUR">EUR €</option>
              </select>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
