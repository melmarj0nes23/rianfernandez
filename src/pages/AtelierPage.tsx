import React from "react";
import { Link } from "react-router-dom";
import { useAtelier } from "@/context/AtelierContext";

export default function AtelierPage() {
  const { atelierConfig } = useAtelier();

  return (
    <main className="mx-auto max-w-7xl px-6 pt-8 pb-16 lg:px-12 lg:pt-12 lg:pb-20">
      <div className="grid grid-cols-1 items-center gap-14 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <div className="aspect-[3/4] overflow-hidden bg-[#F6F5F3]">
            <img
              src={atelierConfig.image}
              alt="Rian Fernandez Atelier Heritage"
              className="h-full w-full object-cover object-top"
            />
          </div>
        </div>

        <div className="lg:col-span-6 lg:pl-8">
          <p className="text-[10px] uppercase tracking-[0.32em] text-[#A6895B]">
            {atelierConfig.eyebrow}
          </p>
          <h1 className="mt-3 font-editorial text-4xl font-normal leading-tight text-[#161412] sm:text-5xl">
            {atelierConfig.headline}
          </h1>
          <div className="mt-6 space-y-4 text-sm leading-relaxed text-[#6E675F]">
            <p>{atelierConfig.paragraph1}</p>
            <p>{atelierConfig.paragraph2}</p>
          </div>

          <div className="mt-10 grid grid-cols-3 gap-6 border-y border-[#161412]/10 py-8">
            {atelierConfig.stats.map((stat, idx) => (
              <div key={`${stat.label}-${idx}`}>
                <p className="font-editorial text-3xl text-[#161412]">
                  {stat.value}
                </p>
                <p className="mt-1 text-[10px] uppercase tracking-[0.2em] text-[#6E675F]">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-8 flex justify-center lg:block">
            <Link
              to="/book-an-appointment"
              className="inline-block bg-[#161412] px-8 py-4 text-center text-[11px] uppercase tracking-[0.24em] text-[#FFFFFF] transition-colors hover:bg-[#7D633A]"
            >
              Request a Private{" "}
              <span className="hidden sm:inline">Atelier </span>Consultation
            </Link>
          </div>
        </div>
      </div>

      {/* Press & Global Runway Recognition */}
      <section className="mx-auto mt-20 max-w-5xl pt-6">
        <div className="text-center">
          <p className="text-[10px] font-medium uppercase tracking-[0.32em] text-[#7D633A]">
            Global Runways &amp; Editorial Recognition
          </p>
          <h2 className="mt-2 font-editorial text-3xl font-normal italic text-[#161412] sm:text-4xl">
            Presented &amp; Celebrated Worldwide
          </h2>
        </div>

        <div className="mt-10 grid grid-cols-2 gap-x-8 gap-y-10 border-y border-[#161412]/12 py-12 text-center sm:grid-cols-3">
          {atelierConfig.pressOutlets.map((outlet, idx) => (
            <div
              key={`${outlet}-${idx}`}
              className="flex flex-col items-center justify-center px-2"
            >
              <span className="text-[9px] uppercase tracking-[0.28em] text-[#7D633A]">
                {String(idx + 1).padStart(2, "0")}
              </span>
              <p className="mt-2 font-editorial text-2xl font-light tracking-wide text-[#161412] sm:text-3xl">
                {outlet}
              </p>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
