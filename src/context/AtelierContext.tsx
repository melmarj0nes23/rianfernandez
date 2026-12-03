import React, { createContext, useContext, useState } from "react";
import { Creation, CurrencyCode } from "@/data/collections";
import { BagItem } from "@/components/SelectionDrawer";

interface AtelierContextValue {
  currency: CurrencyCode;
  setCurrency: (c: CurrencyCode) => void;
  fittingItems: Creation[];
  toggleFitting: (creation: Creation) => void;
  removeFitting: (id: string) => void;
  bagItems: BagItem[];
  acquireRTW: (creation: Creation, size: string) => void;
  updateBagQty: (id: string, size: string, delta: number) => void;
  clearBag: () => void;
  drawerOpen: boolean;
  drawerTab: "fitting" | "bag";
  openDrawer: (tab: "fitting" | "bag") => void;
  closeDrawer: () => void;
  activeCreation: Creation | null;
  setActiveCreation: (c: Creation | null) => void;
}

const AtelierContext = createContext<AtelierContextValue | null>(null);

export function AtelierProvider({ children }: { children: React.ReactNode }) {
  const [currency, setCurrency] = useState<CurrencyCode>("USD");
  const [fittingItems, setFittingItems] = useState<Creation[]>([]);
  const [bagItems, setBagItems] = useState<BagItem[]>([]);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerTab, setDrawerTab] = useState<"fitting" | "bag">("fitting");
  const [activeCreation, setActiveCreation] = useState<Creation | null>(null);

  const toggleFitting = (creation: Creation) => {
    setFittingItems((prev) =>
      prev.some((i) => i.id === creation.id)
        ? prev.filter((i) => i.id !== creation.id)
        : [...prev, creation]
    );
  };

  const removeFitting = (id: string) => {
    setFittingItems((prev) => prev.filter((i) => i.id !== id));
  };

  const acquireRTW = (creation: Creation, size: string) => {
    setBagItems((prev) => {
      const existing = prev.find(
        (i) => i.creation.id === creation.id && i.size === size
      );
      if (existing) {
        return prev.map((i) =>
          i.creation.id === creation.id && i.size === size
            ? { ...i, quantity: i.quantity + 1 }
            : i
        );
      }
      return [...prev, { creation, size, quantity: 1 }];
    });
    setActiveCreation(null);
    setDrawerTab("bag");
    setDrawerOpen(true);
  };

  const updateBagQty = (id: string, size: string, delta: number) => {
    setBagItems((prev) =>
      prev
        .map((i) =>
          i.creation.id === id && i.size === size
            ? { ...i, quantity: i.quantity + delta }
            : i
        )
        .filter((i) => i.quantity > 0)
    );
  };

  const clearBag = () => setBagItems([]);

  const openDrawer = (tab: "fitting" | "bag") => {
    setDrawerTab(tab);
    setDrawerOpen(true);
  };

  const closeDrawer = () => setDrawerOpen(false);

  return (
    <AtelierContext.Provider
      value={{
        currency,
        setCurrency,
        fittingItems,
        toggleFitting,
        removeFitting,
        bagItems,
        acquireRTW,
        updateBagQty,
        clearBag,
        drawerOpen,
        drawerTab,
        openDrawer,
        closeDrawer,
        activeCreation,
        setActiveCreation,
      }}
    >
      {children}
    </AtelierContext.Provider>
  );
}

export function useAtelier() {
  const ctx = useContext(AtelierContext);
  if (!ctx) throw new Error("useAtelier must be used inside AtelierProvider");
  return ctx;
}
