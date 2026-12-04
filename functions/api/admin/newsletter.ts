interface Env {
  CLERK_SECRET_KEY?: string;
  RESEND_API_KEY?: string;
}

export const onRequestPost = async ({
  request,
  env,
}: {
  request: Request;
  env: Env;
}) => {
  if (!env.RESEND_API_KEY) {
    return new Response("Missing RESEND_API_KEY", { status: 500 });
  }
  const { subject, headline, body, recipients } = (await request.json()) as {
    subject: string;
    headline: string;
    body: string;
    recipients: string[];
  };

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${env.RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: "Rian Fernandez Atelier <rf-atelier@rian-fernandez.com>",
      to: recipients,
      subject,
      html: `<div style="background:#FFFFFF;color:#161412;padding:40px;font-family:Georgia,serif;"><h1 style="font-weight:400;">${headline}</h1><p style="font-family:sans-serif;font-size:14px;line-height:1.6;color:#6E675F;">${body}</p></div>`,
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    return new Response(errText || "Newsletter send failed", { status: res.status });
  }
  return Response.json({ ok: true });
};
