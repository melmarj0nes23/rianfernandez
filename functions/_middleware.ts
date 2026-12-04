interface D1PreparedStatement {
  all<T = unknown>(): Promise<{ results: T[] }>;
}

interface D1Database {
  prepare(query: string): D1PreparedStatement;
}

interface Env {
  DB?: D1Database;
}

interface CreationMeta {
  id: string;
  title: string;
  subtitle: string;
  image: string;
}

const FALLBACK_CREATIONS: CreationMeta[] = [
  {
    id: "rf-couture-lumiere",
    title: "L’Aurore Sculptée",
    subtitle: "Alabaster & champagne-gold architectural column gown",
    image: "/images/hero-couture.jpg",
  },
  {
    id: "rf-bridal-seraphina",
    title: "Seraphina Cathedral Gown",
    subtitle: "Ivory silk tulle with blooming botanical bead-embroidery",
    image: "/images/bridal-editorial.jpg",
  },
  {
    id: "rf-couture-sovereign",
    title: "Midnight Sovereign",
    subtitle: "Obsidian velvet & sapphire mirror-drop evening gown",
    image: "/images/pageant-crown.jpg",
  },
  {
    id: "rf-bridal-kinnaree",
    title: "Aurelia Trumpet Bridal",
    subtitle: "Sculpted off-shoulder bodice with cascading crystal train",
    image: "/images/hero-couture.jpg",
  },
  {
    id: "rf-rtw-alcala-dress",
    title: "Alcala Draped Silk Column",
    subtitle: "Bias-cut alabaster silk-crepe evening dress",
    image: "/images/hero-couture.jpg",
  },
  {
    id: "rf-rtw-manila-cape",
    title: "Manila Pearl-Trimmed Capelet Gown",
    subtitle: "Ivory georgette silhouette with detachable sheer cape",
    image: "/images/bridal-editorial.jpg",
  },
  {
    id: "rf-rtw-obsidian-blazer",
    title: "Nocturne Crystal-Lapel Tailored Gown",
    subtitle: "Structured evening tailoring with hand-beaded lapel",
    image: "/images/pageant-crown.jpg",
  },
];

const STATIC_ROUTE_META: Record<
  string,
  { title: string; description: string; image?: string }
> = {
  "/haute-couture": {
    title: "Haute Couture | Rian Fernandez Atelier",
    description:
      "One-of-one architectural eveningwear handcrafted with Swarovski crystal lattice, silk gazar, and Filipino heritage beadwork.",
  },
  "/bridal": {
    title: "Bridal Couture | Rian Fernandez Atelier",
    description:
      "Bespoke bridal ballgowns, trumpet silhouettes, A-line lace creations, and minimalist columns tailored to measure.",
    image: "/images/bridal-editorial.jpg",
  },
  "/ready-to-wear": {
    title: "Ready-to-Wear | Rian Fernandez Atelier",
    description:
      "Fluid mulberry silk-crepe columns and crystal-lapel evening tailoring crafted in our Philippine ateliers.",
  },
  "/atelier-archive": {
    title: "Atelier Archive | Rian Fernandez Atelier",
    description:
      "Past-season couture, bespoke bridal studies, and rare atelier creations preserved from earlier presentations.",
  },
  "/crowned-couture": {
    title: "Crowned Couture | Rian Fernandez Atelier",
    description:
      "Championship eveningwear created for the Miss Universe stage, international fashion weeks, and historic commissions.",
    image: "/images/pageant-crown.jpg",
  },
  "/atelier": {
    title: "The Atelier & Heritage | Rian Fernandez Atelier",
    description:
      "Founded in 2012 in Alcala, Pangasinan—bringing Filipino hand-embroidery and architectural couture to New York, Dubai, and Manila.",
    image: "/images/bridal-editorial.jpg",
  },
  "/films": {
    title: "Atelier Films | Rian Fernandez Atelier",
    description:
      "Runway presentations, behind-the-scenes craftsmanship monographs, and editorial films from Rian Fernandez Atelier.",
  },
  "/book-an-appointment": {
    title: "Private Appointments | Rian Fernandez Atelier",
    description:
      "Request a private bridal or couture consultation in Makati, Alcala Pangasinan, or virtually worldwide.",
  },
  "/policies": {
    title: "Client Care & Policies | Rian Fernandez Atelier",
    description:
      "Bespoke commissioning timelines, private fittings, and international courier care from Rian Fernandez Atelier.",
  },
};

function slugify(item: Pick<CreationMeta, "id" | "title">): string {
  const base = item.title
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  return base || item.id;
}

function toAbsoluteUrl(origin: string, img: string): string {
  if (img.startsWith("http://") || img.startsWith("https://")) return img;
  return `${origin}${img.startsWith("/") ? "" : "/"}${img}`;
}

function toSocialOgUrl(origin: string, img: string): string {
  const abs = toAbsoluteUrl(origin, img);
  try {
    const parsed = new URL(abs);
    if (
      parsed.hostname === "rian-fernandez.com" ||
      parsed.hostname.endsWith(".rian-fernandez.com")
    ) {
      return `${origin}/cdn-cgi/image/width=1200,height=630,fit=cover,gravity=0.5x0.15,format=jpeg,quality=85/${abs}`;
    }
  } catch {
    // Fallback to untransformed URL
  }
  return abs;
}

export const onRequest = async ({
  request,
  env,
  next,
}: {
  request: Request;
  env: Env;
  next: () => Promise<Response>;
}) => {
  const url = new URL(request.url);
  const origin = url.origin;
  const path = url.pathname;

  // Skip APIs and static assets
  if (
    request.method !== "GET" ||
    path.startsWith("/api/") ||
    path.startsWith("/assets/") ||
    path.startsWith("/images/") ||
    path.includes(".")
  ) {
    return next();
  }

  const response = await next();
  const contentType = response.headers.get("content-type") || "";
  if (!contentType.includes("text/html")) {
    return response;
  }

  const Rewriter = (globalThis as unknown as { HTMLRewriter?: new () => any })
    .HTMLRewriter;
  if (!Rewriter) {
    return response;
  }

  const isNoIndex =
    path.startsWith("/admin") ||
    path.startsWith("/profile") ||
    path.startsWith("/sign-in") ||
    path.startsWith("/sign-up");

  const segments = path.split("/").filter(Boolean);
  const catalogSections = [
    "haute-couture",
    "bridal",
    "ready-to-wear",
    "crowned-couture",
    "atelier-archive",
  ];

  let pageTitle =
    "Rian Fernandez Atelier | Haute Couture, Bridal & Ready-to-Wear";
  let pageDescription =
    "The official digital flagship of Rian Fernandez Atelier. Architectural haute couture, ethereal bridal creations, and ready-to-wear crafted in the Philippines.";
  let pageImage = `${origin}/images/og-cover.jpg`;
  let pageImageAlt = "Rian Fernandez Atelier";
  const canonicalUrl = `${origin}${path === "/" ? "/" : path}`;

  if (segments.length === 2 && catalogSections.includes(segments[0])) {
    const slug = segments[1];
    let matched: CreationMeta | undefined;

    if (env.DB) {
      try {
        const res = await env.DB.prepare("SELECT data FROM creations").all<{
          data: string;
        }>();
        const dbCreations = res.results.map(
          (r) => JSON.parse(r.data) as CreationMeta
        );
        matched = dbCreations.find((c) => slugify(c) === slug);
      } catch {
        // Fallback to built-in catalog metadata
      }
    }

    if (!matched) {
      matched = FALLBACK_CREATIONS.find((c) => slugify(c) === slug);
    }

    if (matched) {
      pageTitle = `${matched.title} | Rian Fernandez Atelier`;
      pageDescription = matched.subtitle || pageDescription;
      pageImage = toSocialOgUrl(origin, matched.image);
      pageImageAlt = matched.title;
    }
  } else if (STATIC_ROUTE_META[path]) {
    const meta = STATIC_ROUTE_META[path];
    pageTitle = meta.title;
    pageDescription = meta.description;
    if (meta.image) {
      pageImage = toAbsoluteUrl(origin, meta.image);
    }
  }

  return new Rewriter()
    .on("title", {
      element(el: { setInnerContent: (t: string) => void }) {
        el.setInnerContent(pageTitle);
      },
    })
    .on('meta[name="description"]', {
      element(el: { setAttribute: (k: string, v: string) => void }) {
        el.setAttribute("content", pageDescription);
      },
    })
    .on('meta[name="robots"]', {
      element(el: { setAttribute: (k: string, v: string) => void }) {
        el.setAttribute(
          "content",
          isNoIndex ? "noindex, nofollow" : "index, follow"
        );
      },
    })
    .on('link[rel="canonical"]', {
      element(el: { setAttribute: (k: string, v: string) => void }) {
        el.setAttribute("href", canonicalUrl);
      },
    })
    .on('meta[property="og:title"]', {
      element(el: { setAttribute: (k: string, v: string) => void }) {
        el.setAttribute("content", pageTitle);
      },
    })
    .on('meta[property="og:description"]', {
      element(el: { setAttribute: (k: string, v: string) => void }) {
        el.setAttribute("content", pageDescription);
      },
    })
    .on('meta[property="og:image"]', {
      element(el: { setAttribute: (k: string, v: string) => void }) {
        el.setAttribute("content", pageImage);
      },
    })
    .on('meta[property="og:image:alt"]', {
      element(el: { setAttribute: (k: string, v: string) => void }) {
        el.setAttribute("content", pageImageAlt);
      },
    })
    .on('meta[property="og:url"]', {
      element(el: { setAttribute: (k: string, v: string) => void }) {
        el.setAttribute("content", canonicalUrl);
      },
    })
    .on('meta[name="twitter:title"]', {
      element(el: { setAttribute: (k: string, v: string) => void }) {
        el.setAttribute("content", pageTitle);
      },
    })
    .on('meta[name="twitter:description"]', {
      element(el: { setAttribute: (k: string, v: string) => void }) {
        el.setAttribute("content", pageDescription);
      },
    })
    .on('meta[name="twitter:image"]', {
      element(el: { setAttribute: (k: string, v: string) => void }) {
        el.setAttribute("content", pageImage);
      },
    })
    .on('meta[name="twitter:image:alt"]', {
      element(el: { setAttribute: (k: string, v: string) => void }) {
        el.setAttribute("content", pageImageAlt);
      },
    })
    .transform(response);
};
