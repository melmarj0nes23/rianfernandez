interface D1PreparedStatement {
  all<T = unknown>(): Promise<{ results: T[] }>;
}

interface D1Database {
  prepare(query: string): D1PreparedStatement;
}

interface Env {
  DB?: D1Database;
}

interface CreationSitemapRow {
  id: string;
  title: string;
  line: "couture" | "bridal" | "rtw" | "archive";
}

function slugify(item: Pick<CreationSitemapRow, "id" | "title">): string {
  const base = item.title
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  return base || item.id;
}

function lineToPath(line: string): string {
  if (line === "couture") return "/haute-couture";
  if (line === "bridal") return "/bridal";
  if (line === "archive") return "/atelier-archive";
  return "/ready-to-wear";
}

const STATIC_ROUTES = [
  "/",
  "/haute-couture",
  "/bridal",
  "/ready-to-wear",
  "/atelier-archive",
  "/crowned-couture",
  "/atelier",
  "/films",
  "/book-an-appointment",
  "/policies",
];

export const onRequestGet = async ({
  request,
  env,
}: {
  request: Request;
  env: Env;
}) => {
  const origin = new URL(request.url).origin;
  const urls: { loc: string; lastmod?: string; priority: string }[] =
    STATIC_ROUTES.map((route) => ({
      loc: `${origin}${route}`,
      priority: route === "/" ? "1.0" : "0.8",
    }));

  if (env.DB) {
    try {
      const res = await env.DB.prepare(
        "SELECT data, updated_at FROM creations ORDER BY updated_at DESC"
      ).all<{ data: string; updated_at: number }>();

      for (const row of res.results) {
        const parsed = JSON.parse(row.data) as CreationSitemapRow;
        const slug = slugify(parsed);
        const basePath = lineToPath(parsed.line);
        urls.push({
          loc: `${origin}${basePath}/${slug}`,
          lastmod: new Date(row.updated_at || Date.now())
            .toISOString()
            .split("T")[0],
          priority: "0.7",
        });
      }
    } catch {
      // Fall back to static routes if D1 unavailable
    }
  }

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (u) => `  <url>
    <loc>${u.loc}</loc>${u.lastmod ? `\n    <lastmod>${u.lastmod}</lastmod>` : ""}
    <priority>${u.priority}</priority>
  </url>`
  )
  .join("\n")}
</urlset>`;

  return new Response(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
};
