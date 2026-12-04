const RESEND_FROM = "Rian Fernandez Atelier <rf-atelier@rian-fernandez.com>";
const ATELIER_REPLY_TO = "rianfernandez888@gmail.com";

export function escapeHtml(input: string): string {
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function renderAtelierEmail({
  eyebrow,
  headline,
  bodyHtml,
  ctaLabel,
  ctaUrl,
  footerNote = "Makati Atelier · Alcala Pangasinan · Virtual Consultations Worldwide",
}: {
  eyebrow: string;
  headline: string;
  bodyHtml: string;
  ctaLabel?: string;
  ctaUrl?: string;
  footerNote?: string;
}): string {
  const ctaBlock =
    ctaLabel && ctaUrl
      ? `<p style="margin:28px 0 0;"><a href="${escapeHtml(
          ctaUrl
        )}" style="display:inline-block;border-bottom:1px solid #161412;padding-bottom:4px;font-family:sans-serif;font-size:11px;letter-spacing:0.24em;text-transform:uppercase;color:#161412;text-decoration:none;">${escapeHtml(
          ctaLabel
        )}</a></p>`
      : "";

  return `<!doctype html>
<html>
  <body style="margin:0;padding:0;background:#F6F5F3;color:#161412;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#F6F5F3;padding:32px 16px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:580px;background:#FFFFFF;border:1px solid rgba(22,20,18,0.12);padding:40px 32px;">
            <tr>
              <td>
                <p style="margin:0;font-family:sans-serif;font-size:10px;letter-spacing:0.28em;text-transform:uppercase;color:#7D633A;">
                  ${escapeHtml(eyebrow)}
                </p>
                <h1 style="margin:12px 0 0;font-family:Georgia,'Times New Roman',serif;font-size:28px;font-weight:400;line-height:1.25;color:#161412;">
                  ${escapeHtml(headline)}
                </h1>
                <div style="margin:20px 0 0;font-family:sans-serif;font-size:14px;line-height:1.65;color:#4A443E;">
                  ${bodyHtml}
                </div>
                ${ctaBlock}
                <hr style="margin:32px 0 18px;border:none;border-top:1px solid rgba(22,20,18,0.1);" />
                <p style="margin:0;font-family:sans-serif;font-size:11px;letter-spacing:0.08em;color:#6E675F;">
                  ${escapeHtml(footerNote)}
                </p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

export async function sendResendEmail(
  apiKey: string | undefined,
  {
    to,
    subject,
    html,
    replyTo = ATELIER_REPLY_TO,
  }: {
    to: string | string[];
    subject: string;
    html: string;
    replyTo?: string;
  }
): Promise<boolean> {
  if (!apiKey) return false;
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: RESEND_FROM,
        to,
        reply_to: replyTo,
        subject,
        html,
      }),
    });
    return res.ok;
  } catch {
    return false;
  }
}
