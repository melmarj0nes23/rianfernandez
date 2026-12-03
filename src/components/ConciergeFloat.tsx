import React, { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";

export default function ConciergeFloat() {
  const { pathname, search } = useLocation();
  const hasHeroOnRoute =
    pathname === "/" || (pathname === "/bridal" && !search);
  const [open, setOpen] = useState(false);
  const [hiddenOnMobileScroll, setHiddenOnMobileScroll] = useState(false);
  const [inHeroSection, setInHeroSection] = useState(hasHeroOnRoute);

  useEffect(() => {
    setOpen(false);
  }, [pathname, search]);

  useEffect(() => {
    if (!hasHeroOnRoute) {
      setInHeroSection(false);
      return;
    }

    setInHeroSection(window.scrollY < window.innerHeight * 0.75);

    const heroEl =
      document.getElementById("landing-hero") ||
      document.getElementById("bridal-hero");
    if (!heroEl) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        const isHeroVisible = entry.isIntersecting;
        setInHeroSection(isHeroVisible);
        if (isHeroVisible) setOpen(false);
      },
      { threshold: 0.2 }
    );

    observer.observe(heroEl);
    return () => observer.disconnect();
  }, [hasHeroOnRoute]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  useEffect(() => {
    let timer: number | undefined;
    const onScroll = () => {
      if (window.innerWidth >= 768 || open) return;
      setHiddenOnMobileScroll(true);
      if (timer) window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        setHiddenOnMobileScroll(false);
      }, 2000);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (timer) window.clearTimeout(timer);
    };
  }, [open]);

  if (pathname.startsWith("/admin")) return null;

  return (
    <div
      aria-hidden={inHeroSection}
      className={`fixed bottom-5 right-5 z-30 flex flex-col items-end gap-2.5 transition-all duration-300 ${
        inHeroSection
          ? "pointer-events-none translate-y-3 opacity-0"
          : hiddenOnMobileScroll && !open
            ? "pointer-events-none translate-y-3 opacity-0 md:pointer-events-auto md:translate-y-0 md:opacity-100"
            : "translate-y-0 opacity-100"
      }`}
    >
      {open && (
        <div className="w-72 border border-[#161412]/20 bg-[#FFFFFF] p-5 shadow-2xl">
          <div className="flex items-center justify-between border-b border-[#161412]/10 pb-3">
            <div>
              <p className="text-[10px] font-medium uppercase tracking-[0.26em] text-[#7D633A]">
                Rian Fernandez Atelier
              </p>
              <p className="font-editorial text-xl text-[#161412]">
                Client Concierge
              </p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close concierge menu"
              className="p-1 text-xs text-[#4A443E] hover:text-[#161412]"
            >
              ✕
            </button>
          </div>

          <div className="mt-3 divide-y divide-[#161412]/10 text-xs">
            <a
              href="https://wa.me/639275642888"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between py-3 text-[#161412] transition-colors hover:text-[#7D633A]"
            >
              <span className="uppercase tracking-[0.18em]">WhatsApp</span>
              <span className="text-[#4A443E]">+63 927 564 2888 →</span>
            </a>
            <a
              href="https://m.me/rian.fernandez"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between py-3 text-[#161412] transition-colors hover:text-[#7D633A]"
            >
              <span className="uppercase tracking-[0.18em]">Messenger</span>
              <span className="text-[#4A443E]">Send Message Now →</span>
            </a>
            <a
              href="tel:+639275642888"
              className="flex items-center justify-between py-3 text-[#161412] transition-colors hover:text-[#7D633A]"
            >
              <span className="uppercase tracking-[0.18em]">Direct Call</span>
              <span className="text-[#4A443E]">+63 927 564 2888 →</span>
            </a>
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-label="Open Atelier Concierge"
        className="flex items-center gap-2.5 border border-[#161412]/20 bg-[#FFFFFF]/95 px-4 py-2.5 text-[10px] font-medium uppercase tracking-[0.22em] text-[#161412] shadow-md backdrop-blur-md transition-all hover:border-[#7D633A] hover:bg-[#161412] hover:text-[#FFFFFF]"
      >
        <span className="h-2 w-2 rounded-full bg-[#7D633A]" />
        <span>Atelier Concierge</span>
      </button>
    </div>
  );
}
