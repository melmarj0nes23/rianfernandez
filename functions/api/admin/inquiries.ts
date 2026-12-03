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

async function ensureTable(db: D1Database) {
  await db
    .prepare(
      `CREATE TABLE IF NOT EXISTS inquiries (
        id TEXT PRIMARY KEY,
        kind TEXT NOT NULL,
        status TEXT NOT NULL,
        client_name TEXT NOT NULL,
        client_email TEXT NOT NULL,
        data TEXT NOT NULL,
        created_at INTEGER NOT NULL,
        updated_at INTEGER NOT NULL
      )`
    )
    .run();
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
    return Response.json({ connected: false, inquiries: [] });
  }

  await ensureTable(env.DB);
  const rows = await env.DB.prepare(
    "SELECT id, kind, status, client_name, client_email, data, created_at, updated_at FROM inquiries ORDER BY created_at DESC"
  ).all<{
    id: string;
    kind: string;
    status: string;
    client_name: string;
    client_email: string;
    data: string;
    created_at: number;
    updated_at: number;
  }>();

  const inquiries = rows.results.map((r) => {
    let parsed: Record<string, unknown> = {};
    try {
      parsed = JSON.parse(r.data);
    } catch {
      parsed = {};
    }
    return {
      id: r.id,
      kind: r.kind,
      status: r.status,
      clientName: r.client_name,
      clientEmail: r.client_email,
      createdAt: r.created_at,
      updatedAt: r.updated_at,
      ...parsed,
    };
  });

  return Response.json({ connected: true, inquiries });
};

export const onRequestPatch = async ({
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

  const { id, status } = (await request.json()) as {
    id?: string;
    status?: string;
  };
  const allowed = ["new", "contacted", "scheduled", "archived"];
  if (!id || !status || !allowed.includes(status)) {
    return new Response("Invalid inquiry update", { status: 400 });
  }

  await ensureTable(env.DB);
  await env.DB.prepare(
    "UPDATE inquiries SET status = ?, updated_at = ? WHERE id = ?"
  )
    .bind(status, Date.now(), id)
    .run();

  return Response.json({ ok: true });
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

  const url = new URL(request.url);
  const id = url.searchParams.get("id");
  if (!id) {
    return new Response("Missing id", { status: 400 });
  }

  await ensureTable(env.DB);
  await env.DB.prepare("DELETE FROM inquiries WHERE id = ?").bind(id).run();
  return Response.json({ ok: true });
};
