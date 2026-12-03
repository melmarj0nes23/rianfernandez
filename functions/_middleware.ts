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

const SITE_ORIGIN = "https://rianfernandez.pages.dev";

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

function slugify(item: Pick<CreationMeta, "id" | "title">): string {
  const base = item.title
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  return base || item.id;
}

function toAbsoluteUrl(img: string): string {
  if (img.startsWith("http://") || img.startsWith("https://")) return img;
  return `${SITE_ORIGIN}${img.startsWith("/") ? "" : "/"}${img}`;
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

  const segments = path.split("/").filter(Boolean);
  const catalogSections = [
    "haute-couture",
    "bridal",
    "ready-to-wear",
    "crowned-couture",
    "atelier-archive",
  ];

  // If not a /<catalog>/<slug> URL, keep default index.html OG tags (og-cover.jpg)
  if (segments.length !== 2 || !catalogSections.includes(segments[0])) {
    return response;
  }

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

  if (!matched) {
    return response;
  }

  const ogTitle = `${matched.title} | Rian Fernandez Atelier`;
  const ogDescription = matched.subtitle;
  const ogImage = toAbsoluteUrl(matched.image);
  const ogUrl = `${SITE_ORIGIN}${path}`;

  // HTMLRewriter is available globally in Cloudflare Workers / Pages
  const Rewriter = (globalThis as unknown as { HTMLRewriter?: new () => any })
    .HTMLRewriter;
  if (!Rewriter) {
    return response;
  }

  return new Rewriter()
    .on("title", {
      element(el: { setInnerContent: (t: string) => void }) {
        el.setInnerContent(ogTitle);
      },
    })
    .on('meta[property="og:title"]', {
      element(el: { setAttribute: (k: string, v: string) => void }) {
        el.setAttribute("content", ogTitle);
      },
    })
    .on('meta[property="og:description"]', {
      element(el: { setAttribute: (k: string, v: string) => void }) {
        el.setAttribute("content", ogDescription);
      },
    })
    .on('meta[property="og:image"]', {
      element(el: { setAttribute: (k: string, v: string) => void }) {
        el.setAttribute("content", ogImage);
      },
    })
    .on('meta[property="og:url"]', {
      element(el: { setAttribute: (k: string, v: string) => void }) {
        el.setAttribute("content", ogUrl);
      },
    })
    .on('meta[name="twitter:title"]', {
      element(el: { setAttribute: (k: string, v: string) => void }) {
        el.setAttribute("content", ogTitle);
      },
    })
    .on('meta[name="twitter:description"]', {
      element(el: { setAttribute: (k: string, v: string) => void }) {
        el.setAttribute("content", ogDescription);
      },
    })
    .on('meta[name="twitter:image"]', {
      element(el: { setAttribute: (k: string, v: string) => void }) {
        el.setAttribute("content", ogImage);
      },
    })
    .transform(response);
};
