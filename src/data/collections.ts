export type LineCategory = "couture" | "bridal" | "rtw" | "archive";
export type SilhouetteMood = "Architectural" | "Romantic" | "Beaded" | "Minimalist";
export type SilhouetteCut = "A-Line" | "Ballgown" | "Trumpet" | "Column";
export type BridalCut = SilhouetteCut;
export type CurrencyCode = "USD" | "PHP" | "EUR";

export interface Creation {
  id: string;
  title: string;
  collection: string;
  seasonYear: string;
  line: LineCategory;
  mood: SilhouetteMood;
  silhouetteCut?: SilhouetteCut;
  bridalCut?: BridalCut;
  image: string;
  sideImage?: string;
  backImage?: string;
  detailImage?: string;
  imagePosition?: string;
  subtitle: string;
  craftsmanship: string;
  fabrication: string;
  atelierHours: string;
  priceUSD?: number; // Defined for Ready-to-Wear; Couture/Bridal are By Private Inquiry
  sizes?: string[];
  featuredBadge?: string;
}

export interface AtelierFilm {
  id: string;
  title: string;
  chapter: string;
  duration: string;
  location: string;
  synopsis: string;
  posterImage: string;
  videoUrl?: string;
}

export function getEmbedVideoUrl(
  url?: string
): { type: "iframe" | "video"; src: string } | null {
  if (!url) return null;
  const trimmed = url.trim();
  if (!trimmed) return null;

  // YouTube (watch?v=, youtu.be/, or /embed/)
  const ytMatch = trimmed.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/)|youtu\.be\/)([A-Za-z0-9_-]{6,})/
  );
  if (ytMatch) {
    return {
      type: "iframe",
      src: `https://www.youtube.com/embed/${ytMatch[1]}?autoplay=1&rel=0`,
    };
  }

  // Vimeo (vimeo.com/123456 or player.vimeo.com/video/123456)
  const vimeoMatch = trimmed.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  if (vimeoMatch) {
    return {
      type: "iframe",
      src: `https://player.vimeo.com/video/${vimeoMatch[1]}?autoplay=1`,
    };
  }

  // Direct MP4 / WebM
  return { type: "video", src: trimmed };
}

export interface Milestone {
  year: string;
  title: string;
  subtitle: string;
  description: string;
  location: string;
}

export const CURRENCY_RATES: Record<CurrencyCode, { symbol: string; rate: number }> = {
  USD: { symbol: "$", rate: 1 },
  PHP: { symbol: "₱", rate: 58 },
  EUR: { symbol: "€", rate: 0.92 },
};

export function formatPrice(priceUSD: number, currency: CurrencyCode): string {
  const { symbol, rate } = CURRENCY_RATES[currency];
  const converted = Math.round(priceUSD * rate);
  return `${symbol}${converted.toLocaleString("en-US")}`;
}

export function getCreationSlug(creation: Pick<Creation, "id" | "title">): string {
  const base = creation.title
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  return base || creation.id;
}

export function getCreationCut(
  creation: Pick<Creation, "silhouetteCut" | "bridalCut">
): SilhouetteCut | undefined {
  return creation.silhouetteCut ?? creation.bridalCut;
}

export const CREATIONS: Creation[] = [
  {
    id: "rf-couture-lumiere",
    title: "L’Aurore Sculptée",
    collection: "Atelier Haute Couture — Alcala & Manila",
    seasonYear: "2026–2027",
    line: "couture",
    mood: "Architectural",
    image: "/images/hero-couture.jpg",
    imagePosition: "object-center",
    subtitle: "Alabaster & champagne-gold architectural column gown",
    craftsmanship:
      "Hand-draped silk gazar over an internal architectural corset, illuminated with 14,000 micro-faceted champagne crystals and metallic threadwork.",
    fabrication: "Double-faced silk gazar, French tulle, Swarovski crystal lattice",
    atelierHours: "420 Atelier Hours",
    featuredBadge: "2026–2027 Couture",
  },
  {
    id: "rf-bridal-seraphina",
    title: "Seraphina Cathedral Gown",
    collection: "Bridal Couture — Ethereal Heritage",
    seasonYear: "2026–2027",
    line: "bridal",
    mood: "Romantic",
    bridalCut: "Ballgown",
    image: "/images/bridal-editorial.jpg",
    imagePosition: "object-top",
    subtitle: "Ivory silk tulle with blooming botanical bead-embroidery",
    craftsmanship:
      "Delicate three-dimensional floral appliqués hand-sewn onto illusion French tulle, paired with a sweeping four-meter cathedral veil.",
    fabrication: "Silk organza, Chantilly lace, freshwater pearl & seed-bead motifs",
    atelierHours: "360 Atelier Hours",
    featuredBadge: "Bridal Ballgown",
  },
  {
    id: "rf-couture-sovereign",
    title: "Midnight Sovereign",
    collection: "The Crown Archive — Global Stage",
    seasonYear: "2022–2023",
    line: "couture",
    mood: "Beaded",
    image: "/images/pageant-crown.jpg",
    imagePosition: "object-top",
    subtitle: "Obsidian velvet & sapphire mirror-drop evening gown",
    craftsmanship:
      "Inspired by resilience and reflection—hand-encrusted gunmetal filigree, sapphire crystals, and suspended glass mirror drops over a sculpted silhouette.",
    fabrication: "Silk velvet, gunmetal metallic lace, sapphire crystal & mirror drops",
    atelierHours: "510 Atelier Hours",
    featuredBadge: "Crown Archive",
  },
  {
    id: "rf-bridal-kinnaree",
    title: "Aurelia Trumpet Bridal",
    collection: "Bridal Couture — Modern Royalty",
    seasonYear: "2024–2025",
    line: "bridal",
    mood: "Architectural",
    bridalCut: "Trumpet",
    image: "/images/hero-couture.jpg",
    imagePosition: "object-top",
    subtitle: "Sculpted off-shoulder bodice with cascading crystal train",
    craftsmanship:
      "Precision-boned couture bodice engineered for weightless poise, finished with graduated ivory glass bugle beads along the hem.",
    fabrication: "Italian mikado silk, hand-beaded illusion tulle",
    atelierHours: "310 Atelier Hours",
    featuredBadge: "Bridal Trumpet",
  },
  {
    id: "rf-rtw-alcala-dress",
    title: "Alcala Draped Silk Column",
    collection: "Ready-to-Wear — Capsule I",
    seasonYear: "2026–2027",
    line: "rtw",
    mood: "Minimalist",
    bridalCut: "Column",
    image: "/images/hero-couture.jpg",
    imagePosition: "object-[60%_30%]",
    subtitle: "Bias-cut alabaster silk-crepe evening dress",
    craftsmanship:
      "Fluid bias tailoring crafted in our Pangasinan workroom, accented with subtle champagne hand-stitched shoulder piping.",
    fabrication: "100% heavy mulberry silk crepe de chine",
    atelierHours: "48 Atelier Hours",
    priceUSD: 1450,
    sizes: ["XS", "S", "M", "L", "Made-to-Measure"],
    featuredBadge: "Ready-to-Wear",
  },
  {
    id: "rf-rtw-manila-cape",
    title: "Manila Pearl-Trimmed Capelet Gown",
    collection: "Ready-to-Wear — Capsule I",
    seasonYear: "2026–2027",
    line: "rtw",
    mood: "Romantic",
    bridalCut: "A-Line",
    image: "/images/bridal-editorial.jpg",
    imagePosition: "object-[50%_20%]",
    subtitle: "Ivory georgette silhouette with detachable sheer cape",
    craftsmanship:
      "Designed for civil ceremonies, gallery receptions, and destination evenings—effortless movement with signature atelier finishing.",
    fabrication: "Silk georgette, freshwater pearl button closures",
    atelierHours: "56 Atelier Hours",
    priceUSD: 1850,
    sizes: ["XS", "S", "M", "L", "Made-to-Measure"],
  },
  {
    id: "rf-rtw-obsidian-blazer",
    title: "Nocturne Crystal-Lapel Tailored Gown",
    collection: "Ready-to-Wear — Evening Edit",
    seasonYear: "2024–2025",
    line: "rtw",
    mood: "Beaded",
    image: "/images/pageant-crown.jpg",
    imagePosition: "object-[50%_25%]",
    subtitle: "Structured evening tailoring with hand-beaded lapel",
    craftsmanship:
      "Sharp architectural shoulders balanced by a fluid floor-skimming skirt, hand-finished with tonal obsidian seed beads.",
    fabrication: "Wool-silk barathea, tonal glass beadwork",
    atelierHours: "64 Atelier Hours",
    priceUSD: 2100,
    sizes: ["XS", "S", "M", "L", "Made-to-Measure"],
  },
];

export const ATELIER_FILMS: AtelierFilm[] = [
  {
    id: "film-lumiere",
    title: "L’Aurore Sculptée — Runway & Atelier Film",
    chapter: "Chapter I · 2026–2027 Couture",
    duration: "03:42",
    location: "Alcala, Pangasinan & New York",
    synopsis:
      "An intimate visual study following 420 hours of hand-draped silk gazar and crystal lattice embroidery from sketch to runway.",
    posterImage: "/images/hero-couture.jpg",
  },
  {
    id: "film-seraphina",
    title: "Seraphina — The Bridal Monograph",
    chapter: "Chapter II · Bridal Couture",
    duration: "02:58",
    location: "Makati Private Atelier",
    synopsis:
      "Capturing weightless French tulle, blooming botanical beadwork, and four-meter cathedral veils in morning limestone light.",
    posterImage: "/images/bridal-editorial.jpg",
  },
  {
    id: "film-sovereign",
    title: "The Crown Archive — Reflections in Sapphire",
    chapter: "Chapter III · Global Stage",
    duration: "04:15",
    location: "New Orleans · Bangkok · Mexico City",
    synopsis:
      "Behind the historic Miss Universe eveningwear creations that brought Filipino couture craftsmanship to the world stage.",
    posterImage: "/images/pageant-crown.jpg",
  },
];

export const MILESTONES: Milestone[] = [
  {
    year: "2022",
    title: "Miss Universe Winning Gown",
    subtitle: "R’Bonney Gabriel (USA) — 71st Miss Universe",
    description:
      "Crafted the iconic black velvet and sapphire-crystal gown with suspended mirror drops, earning worldwide acclaim for Filipino couture artistry.",
    location: "New Orleans, USA",
  },
  {
    year: "2024",
    title: "Miss Universe Thailand & Global Top 4",
    subtitle: "Opal Suchata — Thep Kinnaree & Winning Gown",
    description:
      "Made history as an international designer crafting the winning gown for Miss Universe Thailand 2024 and her celebrated Miss Universe 2024 3rd Runner-Up eveningwear.",
    location: "Bangkok & Mexico City",
  },
  {
    year: "75th",
    title: "Official Swimsuit Partner",
    subtitle: "Miss Universe Diamond Edition",
    description:
      "Appointed official swimsuit design partner for the landmark 75th Diamond Edition of Miss Universe, expanding the atelier’s global imprint.",
    location: "Global Stage",
  },
  {
    year: "2012–Present",
    title: "New York & Arab Fashion Weeks",
    subtitle: "ASEAN Fashion Designers Council",
    description:
      "From Alcala, Pangasinan and LaSalle College of the Arts in Singapore to international runways in New York and Dubai.",
    location: "NYFW · Dubai · Manila",
  },
];

export const SALON_LOCATIONS = [
  {
    id: "makati",
    name: "Metro Manila Private Atelier",
    address: "Makati City (Exact address shared upon appointment confirmation)",
    hours: "By Private Appointment · Tuesday – Saturday",
  },
  {
    id: "pangasinan",
    name: "Rian Fernandez Flagship Atelier",
    address: "20 Namtan Bldg., National Road, Alcala, 2425 Pangasinan, Philippines",
    hours: "Monday – Saturday · 10:00 AM – 6:00 PM",
  },
  {
    id: "virtual",
    name: "International Virtual Consultation",
    address: "Private Video Consultation for Overseas Brides & Pageant Delegates",
    hours: "Scheduled across GMT+8, EST & GST time zones",
  },
];
