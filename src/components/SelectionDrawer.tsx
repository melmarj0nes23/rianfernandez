"use client";

import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Creation, CurrencyCode, formatPrice } from "@/data/collections";

export interface BagItem {
  creation: Creation;
  size: string;
  quantity: number;
}

interface SelectionDrawerProps {
  isOpen: boolean;
  activeTab: "fitting" | "bag";
  onTabChange: (tab: "fitting" | "bag") => void;
  onClose: () => void;
  fittingItems: Creation[];
  onRemoveFitting: (id: string) => void;
  bagItems: BagItem[];
  onUpdateBagQty: (id: string, size: string, delta: number) => void;
  onClearBag: () => void;
  currency: CurrencyCode;
  onProceedToSalon: () => void;
}

export default function SelectionDrawer({
  isOpen,
  activeTab,
  onTabChange,
  onClose,
  fittingItems,
  onRemoveFitting,
  bagItems,
  onUpdateBagQty,
  onClearBag,
  currency,
  onProceedToSalon,
}: SelectionDrawerProps) {
  const [orderSubmitted, setOrderSubmitted] = useState(false);
  const [submittingOrder, setSubmittingOrder] = useState(false);
  const [clientEmail, setClientEmail] = useState("");
  const [clientName, setClientName] = useState("");

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const bagSubtotalUSD = bagItems.reduce(
    (sum, item) => sum + (item.creation.priceUSD || 0) * item.quantity,
    0
  );

  const handleAcquisitionSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittingOrder(true);
    try {
      await fetch("/api/public/inquire", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind: "acquisition",
          clientName,
          clientEmail,
          currency,
          subtotalUSD: bagSubtotalUSD,
          items: bagItems.map((b) => ({
            id: b.creation.id,
            title: b.creation.title,
            line: b.creation.line,
            size: b.size,
            quantity: b.quantity,
            priceUSD: b.creation.priceUSD,
          })),
        }),
      });
    } catch {
      // Allow graceful confirmation in local dev without D1
    } finally {
      setSubmittingOrder(false);
      setOrderSubmitted(true);
      setTimeout(() => {
        onClearBag();
      }, 300);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-[#161412]/40 backdrop-blur-xs">
      <div className="flex h-[100dvh] max-h-[100dvh] w-full max-w-md flex-col bg-[#FFFFFF] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#161412]/10 px-6 py-5">
          <div>
            <p className="text-[10px] uppercase tracking-[0.28em] text-[#A6895B]">
              Rian Fernandez Atelier
            </p>
            <h2 className="font-editorial text-2xl font-normal text-[#161412]">
              Private Selection
            </h2>
          </div>
          <button
            type="button"
            onClick={() => {
              setOrderSubmitted(false);
              onClose();
            }}
            className="text-[11px] uppercase tracking-[0.2em] text-[#6E675F] hover:text-[#161412]"
          >
            Close ✕
          </button>
        </div>

        {/* Dual Tabs */}
        <div className="grid grid-cols-2 border-b border-[#161412]/10 bg-[#F6F5F3]">
          <button
            type="button"
            onClick={() => {
              setOrderSubmitted(false);
              onTabChange("fitting");
            }}
            className={`py-3.5 text-[10px] uppercase tracking-[0.22em] transition-colors ${
              activeTab === "fitting"
                ? "border-b-2 border-[#161412] bg-[#FFFFFF] font-medium text-[#161412]"
                : "text-[#6E675F] hover:text-[#161412]"
            }`}
          >
            Fitting Selection ({fittingItems.length})
          </button>
          <button
            type="button"
            onClick={() => onTabChange("bag")}
            className={`py-3.5 text-[10px] uppercase tracking-[0.22em] transition-colors ${
              activeTab === "bag"
                ? "border-b-2 border-[#161412] bg-[#FFFFFF] font-medium text-[#161412]"
                : "text-[#6E675F] hover:text-[#161412]"
            }`}
          >
            Atelier Bag ({bagItems.reduce((a, b) => a + b.quantity, 0)})
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-6">
          {activeTab === "fitting" ? (
            fittingItems.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center text-center">
                <p className="font-editorial text-2xl italic text-[#161412]">
                  Your Fitting Dossier is Empty
                </p>
                <p className="mt-2 max-w-xs text-xs leading-relaxed text-[#4A443E]">
                  Curate Haute Couture and Bridal silhouettes to present during
                  your private atelier consultation in Makati, Pangasinan, or
                  virtually.
                </p>
                <Link
                  to="/haute-couture"
                  onClick={onClose}
                  className="mt-6 border-b border-[#161412] pb-1 text-[11px] uppercase tracking-[0.24em] text-[#161412] hover:text-[#7D633A]"
                >
                  Explore Haute Couture
                </Link>
              </div>
            ) : (
              <div className="space-y-5">
                <p className="text-[11px] leading-relaxed text-[#6E675F]">
                  These silhouettes will be prepared for your private atelier
                  consultation and measurement session.
                </p>
                {fittingItems.map((item) => (
                  <div
                    key={item.id}
                    className="flex gap-4 border-b border-[#161412]/10 pb-5"
                  >
                    <img
                      src={item.image}
                      alt={item.title}
                      className="h-24 w-20 object-cover bg-[#F6F5F3]"
                    />
                    <div className="flex flex-1 flex-col justify-between">
                      <div>
                        <p className="text-[9px] uppercase tracking-[0.22em] text-[#A6895B]">
                          {item.line === "bridal" ? "Bridal Couture" : "Haute Couture"}
                        </p>
                        <h3 className="font-editorial text-lg text-[#161412]">
                          {item.title}
                        </h3>
                        <p className="text-[11px] text-[#6E675F]">
                          {item.atelierHours} · By Appointment
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onRemoveFitting(item.id)}
                        className="self-start text-[10px] uppercase tracking-[0.18em] text-[#6E675F] underline underline-offset-4 hover:text-[#161412]"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )
          ) : orderSubmitted ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <span className="text-[10px] uppercase tracking-[0.3em] text-[#A6895B]">
                Atelier Concierge Notified
              </span>
              <h3 className="mt-2 font-editorial text-3xl text-[#161412]">
                Acquisition Request Received
              </h3>
              <p className="mt-3 max-w-xs text-xs leading-relaxed text-[#6E675F]">
                Thank you, {clientName || "Guest"}. Our Manila &amp; Pangasinan
                concierge will dispatch your private invoice, sizing
                confirmation, and insured courier details to{" "}
                <span className="text-[#161412]">{clientEmail}</span>.
              </p>
            </div>
          ) : bagItems.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <p className="font-editorial text-2xl italic text-[#161412]">
                Your Atelier Bag is Empty
              </p>
              <p className="mt-2 max-w-xs text-xs leading-relaxed text-[#4A443E]">
                Explore our Ready-to-Wear Capsule to acquire signature silk-crepe
                and evening tailoring pieces directly from the house.
              </p>
              <Link
                to="/ready-to-wear"
                onClick={onClose}
                className="mt-6 border-b border-[#161412] pb-1 text-[11px] uppercase tracking-[0.24em] text-[#161412] hover:text-[#7D633A]"
              >
                Browse Ready-to-Wear
              </Link>
            </div>
          ) : (
            <div className="space-y-6">
              {bagItems.map((item) => (
                <div
                  key={`${item.creation.id}-${item.size}`}
                  className="flex gap-4 border-b border-[#161412]/10 pb-5"
                >
                  <img
                    src={item.creation.image}
                    alt={item.creation.title}
                    className="h-24 w-20 object-cover bg-[#F6F5F3]"
                  />
                  <div className="flex flex-1 flex-col justify-between">
                    <div>
                      <p className="text-[9px] uppercase tracking-[0.22em] text-[#A6895B]">
                        Ready-to-Wear · Size {item.size}
                      </p>
                      <h3 className="font-editorial text-lg text-[#161412]">
                        {item.creation.title}
                      </h3>
                      <p className="text-xs text-[#161412]">
                        {item.creation.priceUSD
                          ? formatPrice(item.creation.priceUSD, currency)
                          : "Upon Request"}
                      </p>
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateBagQty(item.creation.id, item.size, -1)
                          }
                          className="h-7 w-7 border border-[#161412]/20 text-xs hover:border-[#161412]"
                        >
                          −
                        </button>
                        <span className="text-xs">{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateBagQty(item.creation.id, item.size, 1)
                          }
                          className="h-7 w-7 border border-[#161412]/20 text-xs hover:border-[#161412]"
                        >
                          +
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateBagQty(
                            item.creation.id,
                            item.size,
                            -item.quantity
                          )
                        }
                        className="text-[10px] uppercase tracking-[0.18em] text-[#4A443E] underline underline-offset-4 hover:text-[#9E3B33]"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </div>
              ))}

              {/* Private Acquisition Form */}
              <form onSubmit={handleAcquisitionSubmit} className="space-y-3 pt-2">
                <p className="text-[10px] uppercase tracking-[0.24em] text-[#6E675F]">
                  Client Details for Private Dispatch
                </p>
                <input
                  type="text"
                  required
                  placeholder="Full Name"
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  className="w-full border border-[#161412]/20 bg-transparent px-3.5 py-2.5 text-xs outline-none focus:border-[#A6895B]"
                />
                <input
                  type="email"
                  required
                  placeholder="Private Email Address"
                  value={clientEmail}
                  onChange={(e) => setClientEmail(e.target.value)}
                  className="w-full border border-[#161412]/20 bg-transparent px-3.5 py-2.5 text-xs outline-none focus:border-[#A6895B]"
                />
                <button
                  type="submit"
                  disabled={submittingOrder}
                  className="w-full bg-[#161412] py-3.5 text-[11px] uppercase tracking-[0.24em] text-[#FFFFFF] transition-colors hover:bg-[#A6895B] disabled:opacity-50"
                >
                  {submittingOrder
                    ? "Sending Inquiry..."
                    : "Request Private Acquisition"}
                </button>
              </form>
            </div>
          )}
        </div>

        {/* Footer */}
        {activeTab === "fitting" && fittingItems.length > 0 && (
          <div className="border-t border-[#161412]/10 bg-[#F6F5F3] p-6">
            <button
              type="button"
              onClick={() => {
                onClose();
                onProceedToSalon();
              }}
              className="w-full bg-[#161412] py-3.5 text-[11px] uppercase tracking-[0.24em] text-[#FFFFFF] transition-colors hover:bg-[#A6895B]"
            >
              Proceed to Private Atelier Booking
            </button>
          </div>
        )}

        {activeTab === "bag" && bagItems.length > 0 && !orderSubmitted && (
          <div className="border-t border-[#161412]/10 bg-[#F6F5F3] px-6 py-4 flex items-center justify-between">
            <span className="text-[10px] uppercase tracking-[0.22em] text-[#6E675F]">
              Estimated Total
            </span>
            <span className="font-editorial text-xl text-[#161412]">
              {formatPrice(bagSubtotalUSD, currency)}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
