interface D1PreparedStatement {
  bind(...values: unknown[]): D1PreparedStatement;
  run(): Promise<unknown>;
}

interface D1Database {
  prepare(query: string): D1PreparedStatement;
}

interface Env {
  DB?: D1Database;
}

export const onRequestPost = async ({
  request,
  env,
}: {
  request: Request;
  env: Env;
}) => {
  const { email } = (await request.json()) as { email?: string };
  const normalized = (email || "").trim().toLowerCase();
  if (!normalized || !normalized.includes("@")) {
    return new Response("Invalid email", { status: 400 });
  }

  if (!env.DB) {
    return Response.json({ ok: true, persisted: false });
  }

  await env.DB.prepare(
    "INSERT OR IGNORE INTO subscribers (email, created_at) VALUES (?, ?)"
  )
    .bind(normalized, Date.now())
    .run();

  return Response.json({ ok: true, persisted: true });
};
