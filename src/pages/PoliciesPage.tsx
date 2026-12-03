import React from "react";
import { Link } from "react-router-dom";

export default function PoliciesPage() {
  return (
    <main className="mx-auto max-w-4xl px-6 pt-8 pb-16 lg:px-12 lg:pt-12 lg:pb-20">
      <div className="border-b border-[#161412]/10 pb-10">
        <p className="text-[11px] font-medium uppercase tracking-[0.3em] text-[#7D633A]">
          Client Care &amp; Legal
        </p>
        <h1 className="mt-3 font-editorial text-5xl font-normal text-[#161412]">
          Atelier Policies
        </h1>
        <p className="mt-4 text-sm leading-relaxed text-[#4A443E]">
          Transparency, insured global logistics, and confidentiality for
          Rian Fernandez Atelier private clients.
        </p>
      </div>

      <div className="divide-y divide-[#161412]/10">
        <section id="shipping" className="py-10">
          <h2 className="font-editorial text-3xl text-[#161412]">
            Shipping &amp; Global Dispatch
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#4A443E]">
            Ready-to-Wear pieces are crafted to order in our Alcala, Pangasinan
            and Manila workrooms and dispatched via insured courier within
            14–21 business days. International deliveries are shipped via DHL
            Express with full tracking and signature upon receipt. Applicable
            import duties or local taxes are calculated based on destination.
          </p>
        </section>

        <section id="returns" className="py-10">
          <h2 className="font-editorial text-3xl text-[#161412]">
            Returns &amp; Alterations
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#4A443E]">
            Standard-sized Ready-to-Wear acquisitions may be exchanged or
            returned within 7 days of delivery provided the garment is unworn,
            unaltered, and retains all original atelier tags and garment bag.
            Made-to-Measure, Bridal Couture, and Haute Couture commissions are
            crafted exclusively to your measurements and are final sale;
            complimentary fitting refinements are included prior to final
            release.
          </p>
        </section>

        <section id="bespoke" className="py-10">
          <h2 className="font-editorial text-3xl text-[#161412]">
            Haute Couture &amp; Bridal Commissions
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#4A443E]">
            Bespoke bridal and eveningwear commissions require a private atelier
            or virtual consultation and an initial atelier retainer to reserve
            production hours and source French tulle, silk gazar, and Swarovski
            crystallization. Please allow 8–16 weeks for hand-beaded couture
            creations.
          </p>
        </section>

        <section id="privacy" className="py-10">
          <h2 className="font-editorial text-3xl text-[#161412]">
            Privacy &amp; Client Confidentiality
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#4A443E]">
            Your measurements, fitting selections, ceremony dates, and contact
            details are held in strict confidence by Rian Fernandez Atelier and
            are never shared with third parties. For privacy inquiries, contact{" "}
            <a
              href="mailto:rianfernandez888@gmail.com"
              className="text-[#161412] underline underline-offset-4"
            >
              rianfernandez888@gmail.com
            </a>
            .
          </p>
        </section>
      </div>

      <div className="mt-6 border-t border-[#161412]/10 pt-10">
        <Link
          to="/book-an-appointment"
          className="inline-block bg-[#161412] px-8 py-4 text-xs uppercase tracking-[0.24em] text-[#FAF8F5] hover:bg-[#7D633A]"
        >
          Contact Client Concierge
        </Link>
      </div>
    </main>
  );
}
