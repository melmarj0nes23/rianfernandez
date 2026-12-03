import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Show } from "@clerk/react";
import { CurrencyCode } from "@/data/collections";
import { useAtelier } from "@/context/AtelierContext";

const NAV_ROUTES = [
  { label: "Haute Couture", to: "/haute-couture", sub: "2026–2027 & Seasonal" },
  { label: "Bridal Couture", to: "/bridal", sub: "Ballgown · A-Line · Trumpet" },
  { label: "Ready-to-Wear", to: "/ready-to-wear", sub: "Capsule Acquisitions" },
  { label: "Couture Archive", to: "/couture-archive", sub: "The Crown & Red Carpet" },
  { label: "The Atelier", to: "/atelier", sub: "Heritage & Savoir-Faire" },
  { label: "Atelier Films", to: "/films", sub: "Runway & Monograph Narratives" },
  { label: "Appointment", to: "/book-an-appointment", sub: "Makati · Alcala · Virtual" },
];

export default function Navbar() {
  const [drawerMenuOpen, setDrawerMenuOpen] = useState(false);
  const location = useLocation();
  const { currency, setCurrency, bagItems, fittingItems, openDrawer } =
    useAtelier();

  const bagCount = bagItems.reduce((sum, i) => sum + i.quantity, 0);
  const fittingCount = fittingItems.length;
  const totalSelections = bagCount + fittingCount;

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-[#161412]/10 bg-[#FAF8F5]/95 backdrop-blur-md">
        <div className="mx-auto grid h-16 max-w-7xl grid-cols-[1fr_auto_1fr] items-center px-4 sm:h-20 sm:px-6 lg:px-12">
          {/* Left: Slide-out Menu Drawer Trigger + Subtle Quick Links */}
          <div className="flex items-center justify-self-start gap-5 lg:gap-7">
            <button
              type="button"
              onClick={() => setDrawerMenuOpen(true)}
              className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-[#161412] transition-colors hover:text-[#A6895B]"
              aria-label="Open navigation menu"
            >
              <span className="flex flex-col gap-1">
                <span className="block h-[1px] w-4 bg-current" />
                <span className="block h-[1px] w-4 bg-current" />
              </span>
              <span className="hidden sm:inline">Menu</span>
            </button>

            <nav className="hidden items-center gap-6 lg:flex">
              <Link
                to="/haute-couture"
                className={`text-xs uppercase tracking-[0.18em] transition-colors hover:text-[#A6895B] ${
                  location.pathname === "/haute-couture"
                    ? "text-[#A6895B]"
                    : "text-[#161412]/80"
                }`}
              >
                Couture
              </Link>
              <Link
                to="/bridal"
                className={`text-xs uppercase tracking-[0.18em] transition-colors hover:text-[#A6895B] ${
                  location.pathname === "/bridal"
                    ? "text-[#A6895B]"
                    : "text-[#161412]/80"
                }`}
              >
                Bridal
              </Link>
              <Link
                to="/ready-to-wear"
                className={`text-xs uppercase tracking-[0.18em] transition-colors hover:text-[#A6895B] ${
                  location.pathname === "/ready-to-wear"
                    ? "text-[#A6895B]"
                    : "text-[#161412]/80"
                }`}
              >
                Ready-to-Wear
              </Link>
            </nav>
          </div>

          {/* Center Wordmark + Transparent RF Monogram */}
          <Link to="/" className="flex items-center gap-2 text-center sm:gap-3">
            <img
              src="/images/rf-logo.png"
              alt="RF Monogram"
              className="h-6 w-auto object-contain sm:h-8"
            />
            <div className="flex flex-col items-center text-center">
              <span className="font-editorial text-base tracking-[0.16em] text-[#161412] sm:text-2xl sm:tracking-[0.22em]">
                RIAN FERNANDEZ
              </span>
              <span className="text-[9px] uppercase tracking-[0.3em] text-[#7D633A] sm:text-[11px] sm:tracking-[0.36em]">
                Atelier
              </span>
            </div>
          </Link>

          {/* Right Utilities */}
          <div className="flex items-center justify-self-end gap-4 lg:gap-7">
            <Link
              to="/films"
              className={`hidden text-xs uppercase tracking-[0.18em] transition-colors hover:text-[#A6895B] lg:inline-block ${
                location.pathname === "/films"
                  ? "text-[#A6895B]"
                  : "text-[#161412]/80"
              }`}
            >
              Films
            </Link>
            <Link
              to="/book-an-appointment"
              className={`hidden text-xs uppercase tracking-[0.18em] transition-colors hover:text-[#A6895B] sm:inline-block ${
                location.pathname === "/book-an-appointment"
                  ? "text-[#A6895B]"
                  : "text-[#161412]/80"
              }`}
            >
              Appointment
            </Link>

            <select
              aria-label="Select currency"
              value={currency}
              onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
              className="hidden shrink-0 whitespace-nowrap cursor-pointer bg-transparent text-xs uppercase tracking-[0.14em] text-[#4A443E] outline-none hover:text-[#161412] sm:block"
            >
              <option value="USD">USD $</option>
              <option value="PHP">PHP ₱</option>
              <option value="EUR">EUR €</option>
            </select>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() =>
                  openDrawer(bagCount > 0 && fittingCount === 0 ? "bag" : "fitting")
                }
                aria-label="Open Atelier Bag and Fitting Selection"
                className="relative flex items-center justify-center p-1.5 text-[#161412] transition-colors hover:text-[#A6895B]"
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
                  <span className="absolute -right-1 -top-0.5 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-[#161412] px-1 text-[9px] text-[#FAF8F5]">
                    {totalSelections}
                  </span>
                )}
              </button>

              <Show when="signed-out">
                <Link
                  to="/sign-in"
                  aria-label="Client Sign In"
                  className="flex items-center justify-center p-1.5 text-[#161412] transition-colors hover:text-[#A6895B]"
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
                  className="relative flex items-center justify-center p-1.5 text-[#161412] transition-colors hover:text-[#A6895B]"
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

      {/* Left Slide-Out Navigation Drawer (Michael Cinco Pattern) */}
      {drawerMenuOpen && (
        <div
          className="fixed inset-0 z-50 flex bg-[#161412]/40 backdrop-blur-xs"
          onClick={() => setDrawerMenuOpen(false)}
        >
          <div
            className="flex h-full w-full max-w-sm flex-col justify-between bg-[#FAF8F5] p-8 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div>
              <div className="flex items-center justify-between border-b border-[#161412]/10 pb-5">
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

              <nav className="mt-8 space-y-5">
                {NAV_ROUTES.map((route) => (
                  <Link
                    key={route.to}
                    to={route.to}
                    onClick={() => setDrawerMenuOpen(false)}
                    className="group block border-b border-[#161412]/8 pb-3.5"
                  >
                    <span className="font-editorial text-2xl text-[#161412] transition-colors group-hover:text-[#A6895B]">
                      {route.label}
                    </span>
                    <span className="mt-0.5 block text-[10px] uppercase tracking-[0.2em] text-[#6E675F]">
                      {route.sub}
                    </span>
                  </Link>
                ))}
              </nav>
            </div>

            <div className="flex items-center justify-between border-t border-[#161412]/10 pt-5">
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
