interface D1PreparedStatement {
  all<T = unknown>(): Promise<{ results: T[] }>;
}

interface D1Database {
  prepare(query: string): D1PreparedStatement;
}

interface Env {
  DB?: D1Database;
}

export const onRequestGet = async ({ env }: { env: Env }) => {
  if (!env.DB) {
    return Response.json({ connected: false });
  }

  try {
    const [creationsRes, filmsRes, landingRes, atelierRes, archiveRes, bridalRes] =
      await Promise.all([
        env.DB.prepare(
          "SELECT data FROM creations ORDER BY updated_at DESC"
        ).all<{ data: string }>(),
        env.DB.prepare("SELECT data FROM films ORDER BY updated_at DESC").all<{
          data: string;
        }>(),
        env.DB.prepare(
          "SELECT value FROM site_config WHERE key = 'landing_config'"
        ).all<{ value: string }>(),
        env.DB.prepare(
          "SELECT value FROM site_config WHERE key = 'atelier_config'"
        ).all<{ value: string }>(),
        env.DB.prepare(
          "SELECT value FROM site_config WHERE key = 'archive_config'"
        ).all<{ value: string }>(),
        env.DB.prepare(
          "SELECT value FROM site_config WHERE key = 'bridal_config'"
        ).all<{ value: string }>(),
      ]);

    const creations = creationsRes.results.map((r) => JSON.parse(r.data));
    const films = filmsRes.results.map((r) => JSON.parse(r.data));
    const landingConfig = landingRes.results[0]
      ? JSON.parse(landingRes.results[0].value)
      : null;
    const atelierConfig = atelierRes.results[0]
      ? JSON.parse(atelierRes.results[0].value)
      : null;
    const archiveConfig = archiveRes.results[0]
      ? JSON.parse(archiveRes.results[0].value)
      : null;
    const bridalConfig = bridalRes.results[0]
      ? JSON.parse(bridalRes.results[0].value)
      : null;

    return Response.json({
      connected: true,
      creations: creations.length > 0 ? creations : null,
      films: films.length > 0 ? films : null,
      landingConfig,
      atelierConfig,
      archiveConfig,
      bridalConfig,
    });
  } catch (err) {
    return Response.json(
      {
        connected: false,
        error: err instanceof Error ? err.message : "D1 read error",
      },
      { status: 500 }
    );
  }
};
