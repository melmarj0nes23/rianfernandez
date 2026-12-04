import React, { createContext, useContext, useState, useEffect, useRef } from "react";
import { useAuth, useUser } from "@clerk/react";
import {
  ATELIER_FILMS,
  AtelierFilm,
  CREATIONS,
  Creation,
  CurrencyCode,
  MILESTONES,
  SilhouetteCut,
} from "@/data/collections";
import { BagItem } from "@/components/SelectionDrawer";

export interface LandingConfig {
  heroImage: string;
  heroEyebrow: string;
  heroTitle: string;
  heroSubtitle: string;
  heroCta: string;
  coutureCoverImage: string;
  bridalCoverImage: string;
  crownCoverImage: string;
  rtwCoverImage: string;
  filmsCoverImage: string;
  consultationsTitle: string;
  consultationsHighlight: string;
  consultationsBody: string;
  showcaseImages?: Partial<
    Record<
      "rtw" | "couture" | "bridal" | "archive" | "crowned" | "films",
      string[]
    >
  >;
  coutureStripImages?: string[];
}

export const DEFAULT_LANDING_CONFIG: LandingConfig = {
  heroImage: "/images/hero-couture.jpg",
  heroEyebrow: "Rian Fernandez Atelier · Est. 2012",
  heroTitle: "Sculpted in Light.",
  heroSubtitle: "Handcrafted in the Philippines.",
  heroCta: "Explore Haute Couture",
  coutureCoverImage: "/images/hero-couture.jpg",
  bridalCoverImage: "/images/bridal-editorial.jpg",
  crownCoverImage: "/images/pageant-crown.jpg",
  rtwCoverImage: "/images/hero-couture.jpg",
  filmsCoverImage: "/images/bridal-editorial.jpg",
  consultationsTitle: "By Private Appointment,",
  consultationsHighlight: "Step Inside the Atelier.",
  consultationsBody:
    "Every Rian Fernandez creation begins with an unhurried conversation—exploring silhouette, heirloom embroidery, and silk swatches in Makati, Alcala Pangasinan, or privately from anywhere in the world.",
  showcaseImages: {
    rtw: [
      "/images/hero-couture.jpg",
      "/images/bridal-editorial.jpg",
      "/images/pageant-crown.jpg",
    ],
    couture: [
      "/images/hero-couture.jpg",
      "/images/pageant-crown.jpg",
      "/images/bridal-editorial.jpg",
      "/images/hero-couture.jpg",
    ],
    bridal: [
      "/images/bridal-editorial.jpg",
      "/images/hero-couture.jpg",
      "/images/pageant-crown.jpg",
    ],
    archive: [
      "/images/hero-couture.jpg",
      "/images/bridal-editorial.jpg",
      "/images/pageant-crown.jpg",
      "/images/hero-couture.jpg",
    ],
    crowned: [
      "/images/pageant-crown.jpg",
      "/images/hero-couture.jpg",
      "/images/bridal-editorial.jpg",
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

export interface AtelierStat {
  value: string;
  label: string;
}

export interface AtelierPageConfig {
  image: string;
  eyebrow: string;
  headline: string;
  paragraph1: string;
  paragraph2: string;
  stats: AtelierStat[];
  pressOutlets: string[];
}

export const DEFAULT_ATELIER_CONFIG: AtelierPageConfig = {
  image: "/images/bridal-editorial.jpg",
  eyebrow: "The House · Est. 2012",
  headline: "From Alcala, Pangasinan to the Global Runway",
  paragraph1:
    "Born in Alcala, Pangasinan and trained in theatrical costume design at Saint Louis University before completing advanced fashion studies at LaSalle College of the Arts in Singapore, Rian Fernandez founded his atelier in 2012 to bring Filipino hand-embroidery and architectural couture to the world stage.",
  paragraph2:
    "A recognized member of the ASEAN Fashion Designers Council, his house has presented collections at New York Fashion Week and Arab Fashion Week.",
  stats: [
    { value: "2012", label: "Atelier Founded" },
    { value: "500+", label: "Hours Per Gown" },
    { value: "Global", label: "Manila · NYFW · Dubai" },
  ],
  pressOutlets: [
    "Miss Universe",
    "New York Fashion Week",
    "Arab Fashion Week",
    "ASEAN Fashion Council",
    "Tatler Asia",
    "Mega & Metro",
  ],
};

export interface ArchiveMilestone {
  year: string;
  title: string;
  subtitle: string;
  description: string;
  location: string;
  image?: string;
}

export interface ArchivePageConfig {
  eyebrow: string;
  title: string;
  description: string;
  coverImage: string;
  milestones: ArchiveMilestone[];
}

export const DEFAULT_ARCHIVE_CONFIG: ArchivePageConfig = {
  eyebrow: "Global Milestones & One-of-One Pieces",
  title: "Crowned Couture",
  description:
    "Documenting championship eveningwear created for the Miss Universe stage, international fashion weeks, and historic private commissions.",
  coverImage: "/images/pageant-crown.jpg",
  milestones: MILESTONES,
};

export interface BridalPageConfig {
  heroImage: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  bottomEyebrow: string;
  bottomTitle: string;
  bottomBody: string;
  cutImages: Record<SilhouetteCut, string[]>;
}

export const DEFAULT_BRIDAL_CONFIG: BridalPageConfig = {
  heroImage: "/images/bridal-editorial.jpg",
  eyebrow: "Bespoke",
  title: "Bridal",
  subtitle:
    "Hand-beaded lace, silk tulle, and architectural corsetry—tailored to measure in Makati and Alcala, Pangasinan.",
  bottomEyebrow: "Bespoke Bridal",
  bottomTitle: "Every gown begins with a conversation",
  bottomBody:
    "Tailored to your exact measurements in Makati, Alcala Pangasinan, or privately online from anywhere in the world.",
  cutImages: {
    Ballgown: [
      "/images/bridal-editorial.jpg",
      "/images/hero-couture.jpg",
      "/images/pageant-crown.jpg",
      "/images/bridal-editorial.jpg",
    ],
    Trumpet: [
      "/images/hero-couture.jpg",
      "/images/bridal-editorial.jpg",
      "/images/pageant-crown.jpg",
      "/images/hero-couture.jpg",
    ],
    "A-Line": [
      "/images/bridal-editorial.jpg",
      "/images/pageant-crown.jpg",
      "/images/hero-couture.jpg",
      "/images/bridal-editorial.jpg",
    ],
    Column: [
      "/images/pageant-crown.jpg",
      "/images/hero-couture.jpg",
      "/images/bridal-editorial.jpg",
      "/images/pageant-crown.jpg",
    ],
  },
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
  atelierConfig: AtelierPageConfig;
  updateAtelierConfig: (cfg: AtelierPageConfig) => void;
  archiveConfig: ArchivePageConfig;
  updateArchiveConfig: (cfg: ArchivePageConfig) => void;
  bridalConfig: BridalPageConfig;
  updateBridalConfig: (cfg: BridalPageConfig) => void;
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
  landing: "rf_atelier_landing_v4",
  atelier: "rf_atelier_house_v1",
  archive: "rf_atelier_archive_v1",
  bridal: "rf_atelier_bridal_v1",
  subscribers: "rf_atelier_subscribers_v1",
  bag: "rf_atelier_bag_v1",
  fitting: "rf_atelier_fitting_v1",
};

interface CompactBagItem {
  id: string;
  size: string;
  quantity: number;
}

export function AtelierProvider({ children }: { children: React.ReactNode }) {
  const { getToken } = useAuth();
  const { isLoaded: userLoaded, isSignedIn, user } = useUser();
  const hasHydratedFromClerk = useRef(false);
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
  const [atelierConfig, setAtelierConfig] = useState<AtelierPageConfig>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.atelier);
      return saved !== null
        ? { ...DEFAULT_ATELIER_CONFIG, ...JSON.parse(saved) }
        : DEFAULT_ATELIER_CONFIG;
    } catch {
      return DEFAULT_ATELIER_CONFIG;
    }
  });
  const [archiveConfig, setArchiveConfig] = useState<ArchivePageConfig>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.archive);
      return saved !== null
        ? { ...DEFAULT_ARCHIVE_CONFIG, ...JSON.parse(saved) }
        : DEFAULT_ARCHIVE_CONFIG;
    } catch {
      return DEFAULT_ARCHIVE_CONFIG;
    }
  });
  const [bridalConfig, setBridalConfig] = useState<BridalPageConfig>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.bridal);
      return saved !== null
        ? { ...DEFAULT_BRIDAL_CONFIG, ...JSON.parse(saved) }
        : DEFAULT_BRIDAL_CONFIG;
    } catch {
      return DEFAULT_BRIDAL_CONFIG;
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

  const [fittingItems, setFittingItems] = useState<Creation[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.fitting);
      return saved !== null ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [bagItems, setBagItems] = useState<BagItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.bag);
      return saved !== null ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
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
        if (data.atelierConfig) {
          setAtelierConfig({ ...DEFAULT_ATELIER_CONFIG, ...data.atelierConfig });
        }
        if (data.archiveConfig) {
          setArchiveConfig({ ...DEFAULT_ARCHIVE_CONFIG, ...data.archiveConfig });
        }
        if (data.bridalConfig) {
          setBridalConfig({ ...DEFAULT_BRIDAL_CONFIG, ...data.bridalConfig });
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
      localStorage.setItem(STORAGE_KEYS.atelier, JSON.stringify(atelierConfig));
    } catch {
      // ignore storage quota errors
    }
  }, [atelierConfig]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.archive, JSON.stringify(archiveConfig));
    } catch {
      // ignore storage quota errors
    }
  }, [archiveConfig]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.bridal, JSON.stringify(bridalConfig));
    } catch {
      // ignore storage quota errors
    }
  }, [bridalConfig]);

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

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.bag, JSON.stringify(bagItems));
    } catch {
      // ignore storage quota errors
    }
  }, [bagItems]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.fitting, JSON.stringify(fittingItems));
    } catch {
      // ignore storage quota errors
    }
  }, [fittingItems]);

  // Cross-device sync: hydrate bag & fitting selection from Clerk user metadata on sign-in
  useEffect(() => {
    if (!userLoaded) return;
    if (!isSignedIn || !user) {
      hasHydratedFromClerk.current = false;
      return;
    }
    if (hasHydratedFromClerk.current) return;
    hasHydratedFromClerk.current = true;

    const primaryEmail = user.primaryEmailAddress?.emailAddress;
    const createdMs = user.createdAt ? new Date(user.createdAt).getTime() : 0;
    const isBrandNewAccount =
      createdMs > 0 && Date.now() - createdMs < 15 * 60 * 1000;
    if (primaryEmail && isBrandNewAccount) {
      const welcomeKey = `rf_welcomed_${user.id}`;
      try {
        if (!localStorage.getItem(welcomeKey)) {
          localStorage.setItem(welcomeKey, "1");
          void fetch("/api/public/welcome", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              email: primaryEmail,
              firstName: user.firstName || "",
            }),
          }).catch(() => {});
        }
      } catch {
        // ignore storage errors
      }
    }

    const meta = (user.unsafeMetadata || {}) as {
      bag?: CompactBagItem[];
      fittingIds?: string[];
    };

    if (Array.isArray(meta.bag) && meta.bag.length > 0) {
      const remoteBag: BagItem[] = meta.bag
        .map((entry) => {
          const creation = creations.find((c) => c.id === entry.id);
          return creation
            ? { creation, size: entry.size, quantity: entry.quantity }
            : null;
        })
        .filter((x): x is BagItem => x !== null);

      setBagItems((local) => {
        if (local.length === 0) return remoteBag;
        const merged = [...remoteBag];
        for (const loc of local) {
          const idx = merged.findIndex(
            (m) => m.creation.id === loc.creation.id && m.size === loc.size
          );
          if (idx >= 0) {
            merged[idx] = {
              ...merged[idx],
              quantity: Math.max(merged[idx].quantity, loc.quantity),
            };
          } else {
            merged.push(loc);
          }
        }
        return merged;
      });
    }

    if (Array.isArray(meta.fittingIds) && meta.fittingIds.length > 0) {
      const remoteFitting = meta.fittingIds
        .map((id) => creations.find((c) => c.id === id))
        .filter((x): x is Creation => Boolean(x));

      setFittingItems((local) => {
        if (local.length === 0) return remoteFitting;
        const ids = new Set(remoteFitting.map((f) => f.id));
        const merged = [...remoteFitting];
        for (const loc of local) {
          if (!ids.has(loc.id)) merged.push(loc);
        }
        return merged;
      });
    }
  }, [userLoaded, isSignedIn, user, creations]);

  const persistUserSelection = (nextBag: BagItem[], nextFitting: Creation[]) => {
    if (!isSignedIn || !user) return;
    const compactBag: CompactBagItem[] = nextBag.map((b) => ({
      id: b.creation.id,
      size: b.size,
      quantity: b.quantity,
    }));
    const fittingIds = nextFitting.map((f) => f.id);
    user
      .update({
        unsafeMetadata: {
          ...user.unsafeMetadata,
          bag: compactBag,
          fittingIds,
        },
      })
      .catch(() => {});
  };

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

  const updateAtelierConfig = (cfg: AtelierPageConfig) => {
    setAtelierConfig(cfg);
    void syncToD1("POST", { type: "atelier", atelierConfig: cfg });
  };

  const updateArchiveConfig = (cfg: ArchivePageConfig) => {
    setArchiveConfig(cfg);
    void syncToD1("POST", { type: "archive", archiveConfig: cfg });
  };

  const updateBridalConfig = (cfg: BridalPageConfig) => {
    setBridalConfig(cfg);
    void syncToD1("POST", { type: "bridal", bridalConfig: cfg });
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
    setFittingItems((prev) => {
      const next = prev.some((i) => i.id === creation.id)
        ? prev.filter((i) => i.id !== creation.id)
        : [...prev, creation];
      persistUserSelection(bagItems, next);
      return next;
    });
  };

  const removeFitting = (id: string) => {
    setFittingItems((prev) => {
      const next = prev.filter((i) => i.id !== id);
      persistUserSelection(bagItems, next);
      return next;
    });
  };

  const acquireRTW = (creation: Creation, size: string) => {
    setBagItems((prev) => {
      const existing = prev.find(
        (i) => i.creation.id === creation.id && i.size === size
      );
      const next = existing
        ? prev.map((i) =>
            i.creation.id === creation.id && i.size === size
              ? { ...i, quantity: i.quantity + 1 }
              : i
          )
        : [...prev, { creation, size, quantity: 1 }];
      persistUserSelection(next, fittingItems);
      return next;
    });
    setActiveCreation(null);
    setDrawerTab("bag");
    setDrawerOpen(true);
  };

  const updateBagQty = (id: string, size: string, delta: number) => {
    setBagItems((prev) => {
      const next = prev
        .map((i) =>
          i.creation.id === id && i.size === size
            ? { ...i, quantity: i.quantity + delta }
            : i
        )
        .filter((i) => i.quantity > 0);
      persistUserSelection(next, fittingItems);
      return next;
    });
  };

  const clearBag = () => {
    setBagItems([]);
    persistUserSelection([], fittingItems);
  };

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
        atelierConfig,
        updateAtelierConfig,
        archiveConfig,
        updateArchiveConfig,
        bridalConfig,
        updateBridalConfig,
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
