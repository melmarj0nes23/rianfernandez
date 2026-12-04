import { escapeHtml, renderAtelierEmail, sendResendEmail } from "../../_lib/resend";

interface D1PreparedStatement {
  bind(...values: unknown[]): D1PreparedStatement;
  run(): Promise<{ meta?: { changes?: number } }>;
}

interface D1Database {
  prepare(query: string): D1PreparedStatement;
}

interface Env {
  DB?: D1Database;
  RESEND_API_KEY?: string;
}

export const onRequestPost = async ({
  request,
  env,
}: {
  request: Request;
  env: Env;
}) => {
  const { email, firstName } = (await request.json()) as {
    email?: string;
    firstName?: string;
  };
  const normalized = (email || "").trim().toLowerCase();
  if (!normalized || !normalized.includes("@")) {
    return new Response("Invalid email", { status: 400 });
  }

  let shouldSend = true;

  if (env.DB) {
    await env.DB.prepare(
      "CREATE TABLE IF NOT EXISTS welcomed_users (email TEXT PRIMARY KEY, created_at INTEGER NOT NULL)"
    ).run();

    const result = await env.DB.prepare(
      "INSERT OR IGNORE INTO welcomed_users (email, created_at) VALUES (?, ?)"
    )
      .bind(normalized, Date.now())
      .run();

    shouldSend = (result?.meta?.changes ?? 1) > 0;
  }

  if (shouldSend && env.RESEND_API_KEY) {
    const greeting = firstName?.trim()
      ? `Welcome to the Atelier, ${escapeHtml(firstName.trim())}.`
      : "Welcome to Rian Fernandez Atelier.";

    await sendResendEmail(env.RESEND_API_KEY, {
      to: normalized,
      subject: "Welcome to Rian Fernandez Atelier",
      html: renderAtelierEmail({
        eyebrow: "Private Client Dossier · Est. 2012",
        headline: greeting,
        bodyHtml:
          "<p style='margin:0 0 12px;'>Thank you for creating your account with <strong>Rian Fernandez Atelier</strong>.</p><p style='margin:0 0 12px;'>From your Private Dossier, you can curate your fitting list, save preferred atelier measurements, and request bespoke consultations in Makati, Alcala Pangasinan, or virtually worldwide.</p><p style='margin:0;'>We look forward to welcoming you.</p>",
        ctaLabel: "Open Your Private Dossier",
        ctaUrl: "https://rian-fernandez.com/profile",
      }),
    });
  }

  return Response.json({ ok: true, welcomed: shouldSend });
};
