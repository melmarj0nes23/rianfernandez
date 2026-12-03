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
  const body = (await request.json()) as {
    kind?: "appointment" | "acquisition";
    clientName?: string;
    clientEmail?: string;
    clientPhone?: string;
    salon?: string;
    inquiryType?: string;
    preferredDate?: string;
    notes?: string;
    items?: Array<{ id: string; title: string; line?: string; size?: string; quantity?: number; priceUSD?: number }>;
    currency?: string;
    subtotalUSD?: number;
  };

  const clientName = (body.clientName || "").trim();
  const clientEmail = (body.clientEmail || "").trim().toLowerCase();
  const kind = body.kind === "acquisition" ? "acquisition" : "appointment";

  if (!clientName || !clientEmail || !clientEmail.includes("@")) {
    return new Response("Valid client name and email are required", { status: 400 });
  }

  if (!env.DB) {
    return Response.json({ ok: true, persisted: false });
  }

  await env.DB.prepare(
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
  ).run();

  const id = `inq-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  const now = Date.now();
  const payload = {
    clientPhone: (body.clientPhone || "").trim(),
    salon: body.salon || "",
    inquiryType: body.inquiryType || "",
    preferredDate: body.preferredDate || "",
    notes: (body.notes || "").trim(),
    items: body.items || [],
    currency: body.currency || "USD",
    subtotalUSD: body.subtotalUSD || 0,
  };

  await env.DB.prepare(
    "INSERT INTO inquiries (id, kind, status, client_name, client_email, data, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)"
  )
    .bind(
      id,
      kind,
      "new",
      clientName,
      clientEmail,
      JSON.stringify(payload),
      now,
      now
    )
    .run();

  return Response.json({ ok: true, persisted: true, id });
};
