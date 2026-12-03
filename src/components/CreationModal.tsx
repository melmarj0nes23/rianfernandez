"use client";

import React, { useState } from "react";
import { Creation, CurrencyCode, formatPrice } from "@/data/collections";

interface CreationModalProps {
  creation: Creation | null;
  currency: CurrencyCode;
  isSavedToFitting: boolean;
  onClose: () => void;
  onToggleFitting: (creation: Creation) => void;
  onAcquireRTW: (creation: Creation, size: string) => void;
  onBookConsultation: (creation: Creation) => void;
}

export default function CreationModal({
  creation,
  currency,
  isSavedToFitting,
  onClose,
  onToggleFitting,
  onAcquireRTW,
  onBookConsultation,
}: CreationModalProps) {
  const [selectedSize, setSelectedSize] = useState("S");
  const [macroZoom, setMacroZoom] = useState(false);

  if (!creation) return null;

  const isRTW = creation.line === "rtw";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#161412]/55 p-4 backdrop-blur-xs sm:p-8"
      onClick={onClose}
    >
      <div
        className="relative grid max-h-[90vh] w-full max-w-5xl grid-cols-1 overflow-y-auto bg-[#FFFFFF] shadow-2xl lg:grid-cols-12"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute right-5 top-5 z-10 bg-[#FFFFFF]/90 px-3 py-1.5 text-[10px] uppercase tracking-[0.22em] text-[#161412] transition-colors hover:bg-[#161412] hover:text-[#FFFFFF]"
        >
          Close ✕
        </button>

        {/* Editorial Image with Macro Detail Toggle */}
        <div className="relative min-h-[380px] overflow-hidden bg-[#F6F5F3] lg:col-span-6 lg:min-h-[580px]">
          <img
            src={creation.image}
            alt={creation.title}
            onClick={() => setMacroZoom(!macroZoom)}
            className={`h-full w-full cursor-zoom-in object-cover transition-transform duration-700 ${
              creation.imagePosition || "object-center"
            } ${macroZoom ? "scale-150 cursor-zoom-out" : "scale-100"}`}
          />
          <button
            type="button"
            onClick={() => setMacroZoom(!macroZoom)}
            className="absolute bottom-4 left-4 border border-[#FFFFFF]/40 bg-[#161412]/65 px-3 py-1.5 text-[10px] uppercase tracking-[0.2em] text-[#FFFFFF] backdrop-blur-xs"
          >
            {macroZoom ? "Reset View" : "Inspect Beadwork"}
          </button>
        </div>

        {/* Details Panel */}
        <div className="flex flex-col justify-between p-8 sm:p-10 lg:col-span-6">
          <div>
            <p className="text-[10px] uppercase tracking-[0.28em] text-[#A6895B]">
              {creation.collection}
            </p>
            <h2 className="mt-2 font-editorial text-3xl font-normal text-[#161412] sm:text-4xl">
              {creation.title}
            </h2>
            <p className="mt-2 font-editorial text-lg italic text-[#6E675F]">
              {creation.subtitle}
            </p>

            <div className="mt-6 border-y border-[#161412]/10 py-5 space-y-4">
              <div>
                <h3 className="text-[10px] uppercase tracking-[0.24em] text-[#6E675F]">
                  Savoir-Faire &amp; Craftsmanship
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#161412]/85">
                  {creation.craftsmanship}
                </p>
              </div>
              <div className="grid grid-cols-2 gap-4 pt-1">
                <div>
                  <h4 className="text-[10px] uppercase tracking-[0.22em] text-[#6E675F]">
                    Fabrication
                  </h4>
                  <p className="mt-1 text-xs text-[#161412]">
                    {creation.fabrication}
                  </p>
                </div>
                <div>
                  <h4 className="text-[10px] uppercase tracking-[0.22em] text-[#6E675F]">
                    Atelier Investment
                  </h4>
                  <p className="mt-1 text-xs text-[#161412]">
                    {creation.atelierHours}
                  </p>
                </div>
              </div>
            </div>

            {creation.priceUSD && creation.priceUSD > 0 && (
              <div className="mt-6 space-y-4">
                <div className="flex items-baseline justify-between">
                  <span className="text-[10px] uppercase tracking-[0.24em] text-[#6E675F]">
                    Atelier Price
                  </span>
                  <span className="font-editorial text-2xl text-[#161412]">
                    {formatPrice(creation.priceUSD, currency)}
                  </span>
                </div>

                {isRTW && creation.sizes && (
                  <div>
                    <span className="text-[10px] uppercase tracking-[0.24em] text-[#6E675F]">
                      Select Size
                    </span>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {creation.sizes.map((size) => (
                        <button
                          key={size}
                          type="button"
                          onClick={() => setSelectedSize(size)}
                          className={`border px-3.5 py-2 text-[11px] tracking-[0.14em] transition-colors ${
                            selectedSize === size
                              ? "border-[#161412] bg-[#161412] text-[#FFFFFF]"
                              : "border-[#161412]/20 text-[#161412] hover:border-[#A6895B]"
                          }`}
                        >
                          {size}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="mt-8 space-y-3">
            {isRTW ? (
              <>
                <button
                  type="button"
                  onClick={() => onAcquireRTW(creation, selectedSize)}
                  className="w-full bg-[#161412] py-4 text-[11px] uppercase tracking-[0.25em] text-[#FFFFFF] transition-colors hover:bg-[#A6895B]"
                >
                  Acquire Piece — Add to Atelier Bag
                </button>
                <button
                  type="button"
                  onClick={() => onBookConsultation(creation)}
                  className="w-full border border-[#161412]/25 py-3.5 text-[11px] uppercase tracking-[0.22em] text-[#161412] transition-colors hover:border-[#161412]"
                >
                  Request Made-to-Measure Fitting
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => onBookConsultation(creation)}
                  className="w-full bg-[#161412] py-4 text-[11px] uppercase tracking-[0.25em] text-[#FFFFFF] transition-colors hover:bg-[#A6895B]"
                >
                  Request Private Consultation
                </button>
                <button
                  type="button"
                  onClick={() => onToggleFitting(creation)}
                  className={`w-full border py-3.5 text-[11px] uppercase tracking-[0.22em] transition-colors ${
                    isSavedToFitting
                      ? "border-[#A6895B] bg-[#F6F5F3] text-[#161412]"
                      : "border-[#161412]/25 text-[#161412] hover:border-[#161412]"
                  }`}
                >
                  {isSavedToFitting
                    ? "Saved in Fitting Selection ✓"
                    : "Save to Fitting Selection"}
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
