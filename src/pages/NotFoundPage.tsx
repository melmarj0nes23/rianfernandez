import React from "react";
import { Link } from "react-router-dom";

export default function NotFoundPage() {
  return (
    <main className="mx-auto max-w-3xl px-6 py-24 text-center lg:py-32">
      <p className="text-[11px] font-medium uppercase tracking-[0.32em] text-[#7D633A]">
        404 · Page Not Found
      </p>
      <h1 className="mt-3 font-editorial text-5xl font-normal text-[#161412]">
        This Atelier Room Is Empty
      </h1>
      <p className="mt-4 text-sm leading-relaxed text-[#4A443E]">
        The page you requested could not be found. Explore our current Haute
        Couture, Bridal, and Ready-to-Wear collections below.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-4">
        <Link
          to="/"
          className="bg-[#161412] px-7 py-3.5 text-xs uppercase tracking-[0.24em] text-[#FAF8F5] hover:bg-[#7D633A]"
        >
          Return Home
        </Link>
        <Link
          to="/haute-couture"
          className="border border-[#161412]/25 px-7 py-3.5 text-xs uppercase tracking-[0.24em] text-[#161412] hover:border-[#161412]"
        >
          Explore Haute Couture
        </Link>
      </div>
    </main>
  );
}
