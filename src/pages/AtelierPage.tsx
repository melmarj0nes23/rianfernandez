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

          <Link
            to="/book-an-appointment"
            className="mt-8 inline-block bg-[#161412] px-8 py-4 text-[11px] uppercase tracking-[0.24em] text-[#FFFFFF] transition-colors hover:bg-[#7D633A]"
          >
            Request a Private Atelier Consultation
          </Link>
        </div>
      </div>

      {/* Press & Global Runway Recognition */}
      <section className="mt-24 border-t border-[#161412]/10 pt-16">
        <p className="text-center text-[11px] font-medium uppercase tracking-[0.3em] text-[#7D633A]">
          Global Runways &amp; Editorial Recognition
        </p>
        <div className="mt-8 grid grid-cols-2 gap-6 text-center sm:grid-cols-3 lg:grid-cols-6">
          {atelierConfig.pressOutlets.map((outlet, idx) => (
            <div
              key={`${outlet}-${idx}`}
              className="border border-[#161412]/10 bg-[#F6F5F3] px-4 py-6 font-editorial text-xl text-[#161412]"
            >
              {outlet}
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
