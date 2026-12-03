interface D1PreparedStatement {
  bind(...values: unknown[]): D1PreparedStatement;
  run(): Promise<unknown>;
  all<T = unknown>(): Promise<{ results: T[] }>;
}

interface D1Database {
  prepare(query: string): D1PreparedStatement;
}

interface Env {
  DB?: D1Database;
  CLERK_SECRET_KEY?: string;
}

async function verifyAdminIfConfigured(
  request: Request,
  env: Env
): Promise<boolean> {
  if (!env.CLERK_SECRET_KEY) return true;
  const auth = request.headers.get("Authorization") || "";
  const token = auth.replace(/^Bearer\s+/i, "");
  if (!token) return false;
  try {
    const payload = JSON.parse(atob(token.split(".")[1]));
    const userId = payload.sub;
    if (!userId) return false;
    const res = await fetch(`https://api.clerk.com/v1/users/${userId}`, {
      headers: { Authorization: `Bearer ${env.CLERK_SECRET_KEY}` },
    });
    if (!res.ok) return false;
    const user = (await res.json()) as { public_metadata?: { role?: string } };
    return user.public_metadata?.role === "admin";
  } catch {
    return false;
  }
}

export const onRequestGet = async ({
  request,
  env,
}: {
  request: Request;
  env: Env;
}) => {
  if (!(await verifyAdminIfConfigured(request, env))) {
    return new Response("Forbidden", { status: 403 });
  }
  if (!env.DB) {
    return Response.json({ connected: false, subscribers: [] });
  }

  const subs = await env.DB.prepare(
    "SELECT email FROM subscribers ORDER BY created_at DESC"
  ).all<{ email: string }>();

  return Response.json({
    connected: true,
    subscribers: subs.results.map((s) => s.email),
  });
};

export const onRequestPost = async ({
  request,
  env,
}: {
  request: Request;
  env: Env;
}) => {
  if (!(await verifyAdminIfConfigured(request, env))) {
    return new Response("Forbidden", { status: 403 });
  }
  if (!env.DB) {
    return new Response("D1 DB binding not configured", { status: 500 });
  }

  const body = (await request.json()) as {
    type: "creation" | "film" | "landing" | "atelier" | "archive" | "bridal";
    item?: { id: string };
    landingConfig?: unknown;
    atelierConfig?: unknown;
    archiveConfig?: unknown;
    bridalConfig?: unknown;
  };

  const now = Date.now();

  if (body.type === "creation" && body.item) {
    await env.DB.prepare(
      "INSERT OR REPLACE INTO creations (id, data, updated_at) VALUES (?, ?, ?)"
    )
      .bind(body.item.id, JSON.stringify(body.item), now)
      .run();
    return Response.json({ ok: true });
  }

  if (body.type === "film" && body.item) {
    await env.DB.prepare(
      "INSERT OR REPLACE INTO films (id, data, updated_at) VALUES (?, ?, ?)"
    )
      .bind(body.item.id, JSON.stringify(body.item), now)
      .run();
    return Response.json({ ok: true });
  }

  if (body.type === "landing" && body.landingConfig) {
    await env.DB.prepare(
      "INSERT OR REPLACE INTO site_config (key, value, updated_at) VALUES ('landing_config', ?, ?)"
    )
      .bind(JSON.stringify(body.landingConfig), now)
      .run();
    return Response.json({ ok: true });
  }

  if (body.type === "atelier" && body.atelierConfig) {
    await env.DB.prepare(
      "INSERT OR REPLACE INTO site_config (key, value, updated_at) VALUES ('atelier_config', ?, ?)"
    )
      .bind(JSON.stringify(body.atelierConfig), now)
      .run();
    return Response.json({ ok: true });
  }

  if (body.type === "archive" && body.archiveConfig) {
    await env.DB.prepare(
      "INSERT OR REPLACE INTO site_config (key, value, updated_at) VALUES ('archive_config', ?, ?)"
    )
      .bind(JSON.stringify(body.archiveConfig), now)
      .run();
    return Response.json({ ok: true });
  }

  if (body.type === "bridal" && body.bridalConfig) {
    await env.DB.prepare(
      "INSERT OR REPLACE INTO site_config (key, value, updated_at) VALUES ('bridal_config', ?, ?)"
    )
      .bind(JSON.stringify(body.bridalConfig), now)
      .run();
    return Response.json({ ok: true });
  }

  return new Response("Invalid sync payload", { status: 400 });
};

export const onRequestDelete = async ({
  request,
  env,
}: {
  request: Request;
  env: Env;
}) => {
  if (!(await verifyAdminIfConfigured(request, env))) {
    return new Response("Forbidden", { status: 403 });
  }
  if (!env.DB) {
    return new Response("D1 DB binding not configured", { status: 500 });
  }

  const { type, id } = (await request.json()) as {
    type: "creation" | "film";
    id: string;
  };

  if (type === "creation" && id) {
    await env.DB.prepare("DELETE FROM creations WHERE id = ?").bind(id).run();
    return Response.json({ ok: true });
  }

  if (type === "film" && id) {
    await env.DB.prepare("DELETE FROM films WHERE id = ?").bind(id).run();
    return Response.json({ ok: true });
  }

  return new Response("Invalid delete payload", { status: 400 });
};
