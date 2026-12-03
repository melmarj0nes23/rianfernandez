import React from "react";
import { Link } from "react-router-dom";

export default function AtelierPage() {
  return (
    <main className="mx-auto max-w-7xl px-6 pt-8 pb-16 lg:px-12 lg:pt-12 lg:pb-20">
      <div className="grid grid-cols-1 items-center gap-14 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <div className="aspect-[3/4] overflow-hidden bg-[#F3EFEA]">
            <img
              src="/images/bridal-editorial.jpg"
              alt="Rian Fernandez Atelier Heritage"
              className="h-full w-full object-cover object-top"
            />
          </div>
        </div>

        <div className="lg:col-span-6 lg:pl-8">
          <p className="text-[10px] uppercase tracking-[0.32em] text-[#A6895B]">
            The House · Est. 2012
          </p>
          <h1 className="mt-3 font-editorial text-4xl font-normal leading-tight text-[#161412] sm:text-5xl">
            From Alcala, Pangasinan to the Global Runway
          </h1>
          <div className="mt-6 space-y-4 text-sm leading-relaxed text-[#6E675F]">
            <p>
              Born in Alcala, Pangasinan and trained in theatrical costume
              design at Saint Louis University before completing advanced
              fashion studies at{" "}
              <strong className="font-medium text-[#161412]">
                LaSalle College of the Arts in Singapore
              </strong>
              , Rian Fernandez founded his atelier in 2012 to bring Filipino
              hand-embroidery and architectural couture to the world stage.
            </p>
            <p>
              A recognized member of the{" "}
              <strong className="font-medium text-[#161412]">
                ASEAN Fashion Designers Council
              </strong>
              , his house has presented collections at{" "}
              <strong className="font-medium text-[#161412]">
                New York Fashion Week
              </strong>{" "}
              and{" "}
              <strong className="font-medium text-[#161412]">
                Arab Fashion Week
              </strong>
              .
            </p>
          </div>

          <div className="mt-10 grid grid-cols-3 gap-6 border-y border-[#161412]/10 py-8">
            <div>
              <p className="font-editorial text-3xl text-[#161412]">2012</p>
              <p className="mt-1 text-[10px] uppercase tracking-[0.2em] text-[#6E675F]">
                Atelier Founded
              </p>
            </div>
            <div>
              <p className="font-editorial text-3xl text-[#161412]">500+</p>
              <p className="mt-1 text-[10px] uppercase tracking-[0.2em] text-[#6E675F]">
                Hours Per Gown
              </p>
            </div>
            <div>
              <p className="font-editorial text-3xl text-[#161412]">Global</p>
              <p className="mt-1 text-[10px] uppercase tracking-[0.2em] text-[#6E675F]">
                Manila · NYFW · Dubai
              </p>
            </div>
          </div>

          <Link
            to="/book-an-appointment"
            className="mt-8 inline-block bg-[#161412] px-8 py-4 text-[11px] uppercase tracking-[0.24em] text-[#FAF8F5] transition-colors hover:bg-[#7D633A]"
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
          {[
            "Miss Universe",
            "New York Fashion Week",
            "Arab Fashion Week",
            "ASEAN Fashion Council",
            "Tatler Asia",
            "Mega & Metro",
          ].map((outlet) => (
            <div
              key={outlet}
              className="border border-[#161412]/10 bg-[#F3EFEA] px-4 py-6 font-editorial text-xl text-[#161412]"
            >
              {outlet}
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
