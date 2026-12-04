import {
  escapeHtml,
  renderAtelierEmail,
  sendResendEmail,
} from "../../_lib/resend";

interface D1PreparedStatement {
  bind(...values: unknown[]): D1PreparedStatement;
  run(): Promise<unknown>;
}

interface D1Database {
  prepare(query: string): D1PreparedStatement;
}

interface Env {
  DB?: D1Database;
  RESEND_API_KEY?: string;
}

const ATELIER_NOTIFICATION_EMAIL = "rianfernandez888@gmail.com";

const ATELIER_DISPLAY_NAMES: Record<string, string> = {
  makati: "Makati Atelier",
  pangasinan: "Alcala Atelier",
  alcala: "Alcala Atelier",
  virtual: "Virtual Consultation",
};

function formatAtelierLabel(raw?: string): string {
  const key = (raw || "").trim().toLowerCase();
  return ATELIER_DISPLAY_NAMES[key] || (raw || "").trim();
}

function createReferenceCode(): string {
  const year = new Date().getFullYear();
  const suffix = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `RF-${year}-${suffix}`;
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
    preferredTime?: string;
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

  const id = createReferenceCode();
  const now = Date.now();
  const payload = {
    clientPhone: (body.clientPhone || "").trim(),
    salon: formatAtelierLabel(body.salon),
    inquiryType: body.inquiryType || "",
    preferredDate: body.preferredDate || "",
    preferredTime: body.preferredTime || "",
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

  if (env.RESEND_API_KEY) {
    const isAcquisition = kind === "acquisition";
    const itemsListHtml =
      payload.items.length > 0
        ? `<p style="margin:12px 0 4px;"><strong>Selected Pieces:</strong></p><ul style="margin:0;padding-left:18px;">${payload.items
            .map(
              (item) =>
                `<li>${escapeHtml(item.title)}${
                  item.size ? ` · Size ${escapeHtml(item.size)}` : ""
                }${item.quantity && item.quantity > 1 ? ` × ${item.quantity}` : ""}</li>`
            )
            .join("")}</ul>`
        : "";

    const summaryRows = [
      `<p style="margin:0 0 6px;"><strong>Reference:</strong> ${escapeHtml(id)}</p>`,
      payload.salon || payload.inquiryType
        ? `<p style="margin:0 0 6px;"><strong>Atelier / Service:</strong> ${escapeHtml(
            [payload.salon, payload.inquiryType].filter(Boolean).join(" · ")
          )}</p>`
        : "",
      payload.preferredDate || payload.preferredTime
        ? `<p style="margin:0 0 6px;"><strong>Preferred Schedule:</strong> ${escapeHtml(
            [payload.preferredDate, payload.preferredTime]
              .filter(Boolean)
              .join(" · ")
          )}</p>`
        : "",
    ]
      .filter(Boolean)
      .join("");

    await Promise.all([
      sendResendEmail(env.RESEND_API_KEY, {
        to: clientEmail,
        subject: isAcquisition
          ? "Acquisition Inquiry Received — Rian Fernandez Atelier"
          : "Private Consultation Request Received — Rian Fernandez Atelier",
        html: renderAtelierEmail({
          eyebrow: "Private Client Services",
          headline: `We Have Received Your Request, ${clientName}.`,
          bodyHtml: `<p style="margin:0 0 16px;">Thank you for reaching out to Rian Fernandez Atelier. Our atelier concierge is reviewing your request and will respond personally within 24 hours to confirm arrangements.</p><div style="background:#F6F5F3;padding:16px;border-left:2px solid #7D633A;">${summaryRows}${itemsListHtml}</div>`,
          ctaLabel: "Return to the Atelier",
          ctaUrl: "https://rian-fernandez.com/",
        }),
      }),
      sendResendEmail(env.RESEND_API_KEY, {
        to: ATELIER_NOTIFICATION_EMAIL,
        replyTo: clientEmail,
        subject: `[New ${isAcquisition ? "Acquisition" : "Appointment"}] ${clientName}${
          payload.salon || payload.inquiryType
            ? ` — ${payload.salon || payload.inquiryType}`
            : ""
        }`,
        html: renderAtelierEmail({
          eyebrow: "Atelier Concierge Dispatch",
          headline: `New ${isAcquisition ? "Acquisition" : "Consultation"} Inquiry`,
          bodyHtml: `<p style="margin:0 0 6px;"><strong>Client:</strong> ${escapeHtml(
            clientName
          )} (${escapeHtml(clientEmail)})</p>${
            payload.clientPhone
              ? `<p style="margin:0 0 6px;"><strong>Phone:</strong> ${escapeHtml(
                  payload.clientPhone
                )}</p>`
              : ""
          }${summaryRows}${
            payload.notes
              ? `<p style="margin:12px 0 0;"><strong>Notes:</strong><br/>${escapeHtml(
                  payload.notes
                ).replace(/\n/g, "<br/>")}</p>`
              : ""
          }${itemsListHtml}`,
          ctaLabel: "Open in Admin Inquiries",
          ctaUrl: "https://rian-fernandez.com/admin/inquiries",
        }),
      }),
    ]);
  }

  return Response.json({ ok: true, persisted: true, id });
};
