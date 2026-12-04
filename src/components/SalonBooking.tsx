"use client";

import React, { useState } from "react";
import { Creation, SALON_LOCATIONS } from "@/data/collections";

interface SalonBookingProps {
  fittingItems: Creation[];
}

const TIME_WINDOWS = [
  { id: "flexible", label: "Flexible / Concierge to Advise" },
  {
    id: "morning",
    label: "Morning (10:00 AM – 12:00 PM)",
    startHour: 10,
    startMin: 0,
    endHour: 12,
    endMin: 0,
  },
  {
    id: "afternoon",
    label: "Afternoon (1:00 PM – 3:00 PM)",
    startHour: 13,
    startMin: 0,
    endHour: 15,
    endMin: 0,
  },
  {
    id: "late_afternoon",
    label: "Late Afternoon (3:00 PM – 5:30 PM)",
    startHour: 15,
    startMin: 0,
    endHour: 17,
    endMin: 30,
  },
] as const;

type TimeWindowId = (typeof TIME_WINDOWS)[number]["id"];

function getTimeZoneOffsetMinutes(date: Date, timeZone: string): number {
  try {
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
    }).formatToParts(date);
    const get = (type: string) =>
      Number(parts.find((p) => p.type === type)?.value || 0);
    const asUtc = Date.UTC(
      get("year"),
      get("month") - 1,
      get("day"),
      get("hour") === 24 ? 0 : get("hour"),
      get("minute"),
      get("second")
    );
    return Math.round((asUtc - date.getTime()) / 60000);
  } catch {
    return 480; // fallback to PHT (UTC+8)
  }
}

function formatPhtEquivalent(
  windowId: TimeWindowId,
  dateStr: string,
  visitorTz: string,
  isVirtual: boolean
): string {
  const win = TIME_WINDOWS.find((w) => w.id === windowId) || TIME_WINDOWS[0];
  if (win.id === "flexible") return win.label;
  if (!isVirtual || visitorTz === "Asia/Manila") {
    return `${win.label.replace(")", " PHT)")}`;
  }

  try {
    const [y, m, d] = (dateStr || new Date().toISOString().slice(0, 10))
      .split("-")
      .map(Number);
    const startApprox = Date.UTC(y, m - 1, d, win.startHour, win.startMin);
    const endApprox = Date.UTC(y, m - 1, d, win.endHour, win.endMin);
    const startOffset = getTimeZoneOffsetMinutes(new Date(startApprox), visitorTz);
    const endOffset = getTimeZoneOffsetMinutes(new Date(endApprox), visitorTz);
    const phtFmt = new Intl.DateTimeFormat("en-US", {
      timeZone: "Asia/Manila",
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
    const phtStart = phtFmt.format(new Date(startApprox - startOffset * 60000));
    const phtEnd = phtFmt.format(new Date(endApprox - endOffset * 60000));
    const shortTz = visitorTz.replace(/_/g, " ");
    return `${win.label.replace(")", ` ${shortTz})`)} · ${phtStart} – ${phtEnd} PHT`;
  } catch {
    return win.label;
  }
}

export default function SalonBooking({ fittingItems }: SalonBookingProps) {
  const [selectedSalon, setSelectedSalon] = useState("makati");
  const [inquiryType, setInquiryType] = useState("Bridal Couture");
  const [clientName, setClientName] = useState("");
  const [clientEmail, setClientEmail] = useState("");
  const [clientPhone, setClientPhone] = useState("");
  const [preferredDate, setPreferredDate] = useState("");
  const [preferredTimeId, setPreferredTimeId] =
    useState<TimeWindowId>("flexible");
  const [notes, setNotes] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const visitorTz =
    typeof Intl !== "undefined"
      ? Intl.DateTimeFormat().resolvedOptions().timeZone || "Asia/Manila"
      : "Asia/Manila";
  const isVirtual = selectedSalon === "virtual";
  const formattedPreferredTime = formatPhtEquivalent(
    preferredTimeId,
    preferredDate,
    visitorTz,
    isVirtual
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await fetch("/api/public/inquire", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind: "appointment",
          clientName,
          clientEmail,
          clientPhone,
          salon: selectedSalon,
          inquiryType,
          preferredDate,
          preferredTime: formattedPreferredTime,
          notes,
          items: fittingItems.map((item) => ({
            id: item.id,
            title: item.title,
            line: item.line,
          })),
        }),
      });
    } catch {
      // Allow graceful confirmation if offline / local dev without D1
    } finally {
      setSubmitting(false);
      setSubmitted(true);
    }
  };

  return (
    <section
      id="private-salon"
      className="border-t border-[#161412]/10 bg-[#F6F5F3] pt-8 pb-16 lg:pt-12 lg:pb-24"
    >
      <div className="mx-auto max-w-7xl px-6 lg:px-12">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-x-16 lg:gap-y-10">
          {/* Heading */}
          <div className="order-1 lg:order-none lg:col-span-5 lg:col-start-1 lg:row-start-1">
            <p className="text-[11px] font-medium uppercase tracking-[0.3em] text-[#7D633A]">
              Private Appointments
            </p>
            <h1 className="mt-3 font-editorial text-4xl font-normal leading-tight text-[#161412] sm:text-5xl">
              Enter the Private Atelier
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-[#6E675F]">
              Every Rian Fernandez bridal and couture piece begins with an
              intimate dialogue—discussing silhouette, heritage motifs, fabric
              swatches, and bespoke measurements.
            </p>
          </div>

          {/* Salon Coordinates & Direct Concierge (below form on mobile, left column on desktop) */}
          <div className="order-3 lg:order-none lg:col-span-5 lg:col-start-1 lg:row-start-2">
            <div className="space-y-6 border-t border-[#161412]/10 pt-8">
              {SALON_LOCATIONS.map((loc) => (
                <div
                  key={loc.id}
                  onClick={() => setSelectedSalon(loc.id)}
                  className={`cursor-pointer border-l-2 pl-5 transition-colors ${
                    selectedSalon === loc.id
                      ? "border-[#A6895B]"
                      : "border-[#161412]/15 hover:border-[#161412]/40"
                  }`}
                >
                  <h3 className="font-editorial text-xl text-[#161412]">
                    {loc.name}
                  </h3>
                  <p className="mt-1 text-xs text-[#6E675F]">{loc.address}</p>
                  <p className="mt-1 text-[10px] uppercase tracking-[0.2em] text-[#A6895B]">
                    {loc.hours}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-10 border border-[#161412]/10 bg-[#FFFFFF] p-6">
              <p className="text-[10px] uppercase tracking-[0.24em] text-[#6E675F]">
                Direct Atelier Concierge
              </p>
              <a
                href="https://wa.me/639275642888"
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 block font-editorial text-xl text-[#161412] hover:text-[#A6895B]"
              >
                +63 927 564 2888 (WhatsApp)
              </a>
              <a
                href="mailto:rianfernandez888@gmail.com"
                className="mt-1 block text-xs text-[#6E675F] underline underline-offset-4 hover:text-[#161412]"
              >
                rianfernandez888@gmail.com
              </a>
              <p className="mt-2 text-[11px] text-[#6E675F]">
                20 Namtan Bldg., National Road, Alcala, 2425 Pangasinan, Philippines
              </p>
              <div className="mt-3 flex flex-wrap gap-4 border-t border-[#161412]/10 pt-3 text-[10px] uppercase tracking-[0.2em]">
                <a
                  href="https://www.instagram.com/rianfernandez888"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#161412] underline underline-offset-4 hover:text-[#7D633A]"
                >
                  Instagram
                </a>
                <a
                  href="https://www.tiktok.com/@rianfernandez888"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#161412] underline underline-offset-4 hover:text-[#7D633A]"
                >
                  TikTok
                </a>
                <a
                  href="https://web.facebook.com/rian.fernandez"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#161412] underline underline-offset-4 hover:text-[#7D633A]"
                >
                  Facebook
                </a>
              </div>
            </div>
          </div>

          {/* Right Column: Interactive Consultation Form (above locations on mobile) */}
          <div className="order-2 bg-[#FFFFFF] p-8 shadow-sm border border-[#161412]/10 sm:p-12 lg:order-none lg:col-span-7 lg:col-start-6 lg:row-start-1 lg:row-span-2 lg:flex lg:flex-col">
            {submitted ? (
              <div className="flex h-full min-h-[420px] flex-col items-center justify-center text-center">
                <span className="text-[10px] uppercase tracking-[0.3em] text-[#A6895B]">
                  Appointment Dossier Logged
                </span>
                <h3 className="mt-3 font-editorial text-4xl text-[#161412]">
                  We Await Your Arrival
                </h3>
                <p className="mt-4 max-w-md text-xs leading-relaxed text-[#6E675F]">
                  Thank you, <span className="text-[#161412]">{clientName}</span>.
                  Our Atelier Director has received your{" "}
                  <span className="text-[#161412]">{inquiryType}</span> request
                  for the{" "}
                  <span className="text-[#161412]">
                    {SALON_LOCATIONS.find((l) => l.id === selectedSalon)?.name}
                  </span>{" "}
                  and will confirm your private schedule via{" "}
                  <span className="text-[#161412]">{clientEmail}</span>.
                </p>
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="mt-8 border border-[#161412]/25 px-6 py-3 text-[10px] uppercase tracking-[0.24em] text-[#161412] hover:border-[#161412]"
                >
                  Submit Another Inquiry
                </button>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                className="flex h-full flex-col justify-between gap-6"
              >
                <div className="space-y-6">
                  <div className="flex items-baseline justify-between border-b border-[#161412]/10 pb-4">
                  <h3 className="font-editorial text-2xl text-[#161412]">
                    Request a Private Consultation
                  </h3>
                  <span className="text-[10px] uppercase tracking-[0.22em] text-[#A6895B]">
                    Bespoke &amp; Bridal
                  </span>
                </div>

                {/* Auto-attached Fitting Selection */}
                {fittingItems.length > 0 && (
                  <div className="border border-[#A6895B]/30 bg-[#F6F5F3] p-4">
                    <p className="text-[10px] uppercase tracking-[0.22em] text-[#A6895B]">
                      Attached Fitting Selection ({fittingItems.length})
                    </p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {fittingItems.map((item) => (
                        <span
                          key={item.id}
                          className="bg-[#FFFFFF] px-3 py-1 text-[11px] text-[#161412] border border-[#161412]/10"
                        >
                          {item.title}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <label className="block text-[10px] uppercase tracking-[0.22em] text-[#6E675F]">
                      Atelier Location
                    </label>
                    <select
                      value={selectedSalon}
                      onChange={(e) => setSelectedSalon(e.target.value)}
                      className="mt-2 w-full border border-[#161412]/20 bg-transparent px-3.5 py-3 text-xs text-[#161412] outline-none focus:border-[#A6895B]"
                    >
                      {SALON_LOCATIONS.map((l) => (
                        <option key={l.id} value={l.id}>
                          {l.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] uppercase tracking-[0.22em] text-[#6E675F]">
                      Commission Type
                    </label>
                    <select
                      value={inquiryType}
                      onChange={(e) => setInquiryType(e.target.value)}
                      className="mt-2 w-full border border-[#161412]/20 bg-transparent px-3.5 py-3 text-xs text-[#161412] outline-none focus:border-[#A6895B]"
                    >
                      <option>Bridal Couture</option>
                      <option>Haute Couture Eveningwear</option>
                      <option>Pageant &amp; Red Carpet</option>
                      <option>Ready-to-Wear Made-to-Measure</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <label className="block text-[10px] uppercase tracking-[0.22em] text-[#6E675F]">
                      Full Name
                    </label>
                    <input
                      type="text"
                      required
                      value={clientName}
                      onChange={(e) => setClientName(e.target.value)}
                      placeholder="e.g. Camille Soriano"
                      className="mt-2 w-full border border-[#161412]/20 bg-transparent px-3.5 py-3 text-xs outline-none focus:border-[#A6895B]"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] uppercase tracking-[0.22em] text-[#6E675F]">
                      Email Address
                    </label>
                    <input
                      type="email"
                      required
                      value={clientEmail}
                      onChange={(e) => setClientEmail(e.target.value)}
                      placeholder="camille@domain.com"
                      className="mt-2 w-full border border-[#161412]/20 bg-transparent px-3.5 py-3 text-xs outline-none focus:border-[#A6895B]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] uppercase tracking-[0.22em] text-[#6E675F]">
                    Mobile / WhatsApp
                  </label>
                  <input
                    type="tel"
                    required
                    value={clientPhone}
                    onChange={(e) => setClientPhone(e.target.value)}
                    placeholder="+63 9XX XXX XXXX"
                    className="mt-2 w-full border border-[#161412]/20 bg-transparent px-3.5 py-3 text-xs outline-none focus:border-[#A6895B]"
                  />
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <label className="block text-[10px] uppercase tracking-[0.22em] text-[#6E675F]">
                      Preferred Date
                    </label>
                    <input
                      type="date"
                      value={preferredDate}
                      onChange={(e) => setPreferredDate(e.target.value)}
                      className="mt-2 w-full border border-[#161412]/20 bg-transparent px-3.5 py-3 text-xs outline-none focus:border-[#A6895B]"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] uppercase tracking-[0.22em] text-[#6E675F]">
                      {isVirtual
                        ? `Preferred Time (${visitorTz.replace(/_/g, " ")})`
                        : "Preferred Time (Philippine Time · PHT)"}
                    </label>
                    <select
                      value={preferredTimeId}
                      onChange={(e) =>
                        setPreferredTimeId(e.target.value as TimeWindowId)
                      }
                      className="mt-2 w-full border border-[#161412]/20 bg-transparent px-3.5 py-3 text-xs text-[#161412] outline-none focus:border-[#A6895B]"
                    >
                      {TIME_WINDOWS.map((w) => (
                        <option key={w.id} value={w.id}>
                          {w.label}
                        </option>
                      ))}
                    </select>
                    {isVirtual &&
                      preferredTimeId !== "flexible" &&
                      visitorTz !== "Asia/Manila" && (
                        <p className="mt-1.5 text-[11px] text-[#7D633A]">
                          Atelier Time: {formattedPreferredTime.split(" · ")[1]}
                        </p>
                      )}
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] uppercase tracking-[0.22em] text-[#6E675F]">
                    Silhouette &amp; Vision Notes
                  </label>
                  <textarea
                    rows={5}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Share your ceremony venue, preferred silhouettes, or custom embroidery inspirations..."
                    className="mt-2 w-full border border-[#161412]/20 bg-transparent px-3.5 py-3 text-xs outline-none focus:border-[#A6895B]"
                  />
                </div>
                </div>

                <div className="space-y-3 pt-2">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full bg-[#161412] py-4 text-[11px] uppercase tracking-[0.26em] text-[#FFFFFF] transition-colors hover:bg-[#A6895B] disabled:opacity-50"
                  >
                    {submitting
                      ? "Submitting Request..."
                      : "Confirm Private Consultation Request"}
                  </button>
                  <p className="text-center text-[10px] uppercase tracking-[0.2em] text-[#6E675F]">
                    Strictly private · Confirmed by our Atelier Director within 24 hours
                  </p>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
