import React, { createContext, useContext, useState, useEffect } from "react";
import { useAuth } from "@clerk/react";
import { ATELIER_FILMS, AtelierFilm, CREATIONS, Creation, CurrencyCode } from "@/data/collections";
import { BagItem } from "@/components/SelectionDrawer";

export interface ShowcaseImages {
  rtw: string[];
  archive: string[];
  bridal: string[];
  films: string[];
}

export interface LandingConfig {
  heroImage: string;
  heroEyebrow: string;
  heroTitle: string;
  heroCta: string;
  consultationsTitle: string;
  consultationsHighlight: string;
  consultationsBody: string;
  coutureStripTitle: string;
  coutureStripCta: string;
  showcaseImages: ShowcaseImages;
  coutureStripImages: string[];
}

export const DEFAULT_LANDING_CONFIG: LandingConfig = {
  heroImage: "/images/hero-couture.jpg",
  heroEyebrow: "2026 – 2027 Collection",
  heroTitle: "New In",
  heroCta: "Discover the Collection",
  consultationsTitle: "Every creation begins with",
  consultationsHighlight: "a bespoke vision.",
  consultationsBody:
    "Meet the atelier in Makati, Alcala Pangasinan, or virtually for Ready-To-Wear, Bridal Couture, or Haute Couture commissions.",
  coutureStripTitle: "Haute Couture",
  coutureStripCta: "Discover the Collection",
  showcaseImages: {
    rtw: [
      "/images/hero-couture.jpg",
      "/images/pageant-crown.jpg",
      "/images/bridal-editorial.jpg",
      "/images/hero-couture.jpg",
    ],
    archive: [
      "/images/pageant-crown.jpg",
      "/images/hero-couture.jpg",
      "/images/bridal-editorial.jpg",
      "/images/hero-couture.jpg",
    ],
    bridal: [
      "/images/bridal-editorial.jpg",
      "/images/hero-couture.jpg",
      "/images/bridal-editorial.jpg",
      "/images/hero-couture.jpg",
    ],
    films: [
      "/images/hero-couture.jpg",
      "/images/bridal-editorial.jpg",
      "/images/pageant-crown.jpg",
      "/images/hero-couture.jpg",
    ],
  },
  coutureStripImages: [
    "/images/hero-couture.jpg",
    "/images/bridal-editorial.jpg",
    "/images/pageant-crown.jpg",
    "/images/hero-couture.jpg",
    "/images/bridal-editorial.jpg",
    "/images/pageant-crown.jpg",
  ],
};

interface AtelierContextValue {
  currency: CurrencyCode;
  setCurrency: (c: CurrencyCode) => void;
  creations: Creation[];
  addCreation: (c: Creation) => void;
  updateCreation: (c: Creation) => void;
  deleteCreation: (id: string) => void;
  films: AtelierFilm[];
  addFilm: (f: AtelierFilm) => void;
  updateFilm: (f: AtelierFilm) => void;
  deleteFilm: (id: string) => void;
  landingConfig: LandingConfig;
  updateLandingConfig: (cfg: LandingConfig) => void;
  subscribers: string[];
  addSubscriber: (email: string) => void;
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

const STORAGE_KEYS = {
  creations: "rf_atelier_creations_v1",
  films: "rf_atelier_films_v1",
  landing: "rf_atelier_landing_v2",
  subscribers: "rf_atelier_subscribers_v1",
};

export function AtelierProvider({ children }: { children: React.ReactNode }) {
  const { getToken } = useAuth();
  const [currency, setCurrency] = useState<CurrencyCode>("USD");
  const [creations, setCreations] = useState<Creation[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.creations);
      return saved !== null ? JSON.parse(saved) : CREATIONS;
    } catch {
      return [];
    }
  });
  const [films, setFilms] = useState<AtelierFilm[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.films);
      return saved !== null ? JSON.parse(saved) : ATELIER_FILMS;
    } catch {
      return [];
    }
  });
  const [landingConfig, setLandingConfig] = useState<LandingConfig>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.landing);
      return saved !== null
        ? { ...DEFAULT_LANDING_CONFIG, ...JSON.parse(saved) }
        : DEFAULT_LANDING_CONFIG;
    } catch {
      return DEFAULT_LANDING_CONFIG;
    }
  });
  const [subscribers, setSubscribers] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.subscribers);
      return saved !== null ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [fittingItems, setFittingItems] = useState<Creation[]>([]);
  const [bagItems, setBagItems] = useState<BagItem[]>([]);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerTab, setDrawerTab] = useState<"fitting" | "bag">("fitting");
  const [activeCreation, setActiveCreation] = useState<Creation | null>(null);

  // Hydrate live state from Cloudflare D1 when deployed
  useEffect(() => {
    let active = true;
    fetch("/api/public/state")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data || !data.connected) return;
        if (Array.isArray(data.creations)) setCreations(data.creations);
        if (Array.isArray(data.films)) setFilms(data.films);
        if (data.landingConfig) {
          setLandingConfig({ ...DEFAULT_LANDING_CONFIG, ...data.landingConfig });
        }
      })
      .catch(() => {
        // Local dev without D1 binding continues using localStorage seamlessly
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.creations, JSON.stringify(creations));
    } catch {
      // ignore storage quota errors
    }
  }, [creations]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.films, JSON.stringify(films));
    } catch {
      // ignore storage quota errors
    }
  }, [films]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.landing, JSON.stringify(landingConfig));
    } catch {
      // ignore storage quota errors
    }
  }, [landingConfig]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.subscribers, JSON.stringify(subscribers));
    } catch {
      // ignore storage quota errors
    }
  }, [subscribers]);

  const syncToD1 = async (
    method: "POST" | "DELETE",
    payload: Record<string, unknown>
  ) => {
    try {
      const token = await getToken();
      await fetch("/api/admin/sync", {
        method,
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify(payload),
      });
    } catch {
      // Offline / local dev fallback already persisted in localStorage
    }
  };

  const addCreation = (c: Creation) => {
    setCreations((prev) => [c, ...prev]);
    void syncToD1("POST", { type: "creation", item: c });
  };
  const updateCreation = (c: Creation) => {
    setCreations((prev) => prev.map((item) => (item.id === c.id ? c : item)));
    void syncToD1("POST", { type: "creation", item: c });
  };
  const deleteCreation = (id: string) => {
    setCreations((prev) => prev.filter((item) => item.id !== id));
    void syncToD1("DELETE", { type: "creation", id });
  };

  const addFilm = (f: AtelierFilm) => {
    setFilms((prev) => [f, ...prev]);
    void syncToD1("POST", { type: "film", item: f });
  };
  const updateFilm = (f: AtelierFilm) => {
    setFilms((prev) => prev.map((item) => (item.id === f.id ? f : item)));
    void syncToD1("POST", { type: "film", item: f });
  };
  const deleteFilm = (id: string) => {
    setFilms((prev) => prev.filter((item) => item.id !== id));
    void syncToD1("DELETE", { type: "film", id });
  };

  const updateLandingConfig = (cfg: LandingConfig) => {
    setLandingConfig(cfg);
    void syncToD1("POST", { type: "landing", landingConfig: cfg });
  };

  const addSubscriber = (email: string) => {
    const normalized = email.trim().toLowerCase();
    if (!normalized) return;
    setSubscribers((prev) =>
      prev.includes(normalized) ? prev : [normalized, ...prev]
    );
    fetch("/api/public/subscribe", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: normalized }),
    }).catch(() => {});
  };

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
        creations,
        addCreation,
        updateCreation,
        deleteCreation,
        films,
        addFilm,
        updateFilm,
        deleteFilm,
        landingConfig,
        updateLandingConfig,
        subscribers,
        addSubscriber,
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
