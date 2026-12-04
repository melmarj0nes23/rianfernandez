interface R2PutOptions {
  httpMetadata?: {
    contentType?: string;
    cacheControl?: string;
  };
}

interface R2Bucket {
  put(key: string, value: ArrayBuffer | ArrayBufferView, options?: R2PutOptions): Promise<unknown>;
}

interface Env {
  R2_BUCKET?: R2Bucket;
  GITHUB_ASSETS_TOKEN?: string;
  CLERK_SECRET_KEY?: string;
}

const R2_PUBLIC_ORIGIN = "https://cdn.rian-fernandez.com";
const GITHUB_OWNER = "rian-fernandez";
const GITHUB_REPO = "assets";

function getContentType(filename: string): string {
  const lower = filename.toLowerCase();
  if (lower.endsWith(".webp")) return "image/webp";
  if (lower.endsWith(".png")) return "image/png";
  if (lower.endsWith(".avif")) return "image/avif";
  return "image/jpeg";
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

export const onRequestPost = async ({
  request,
  env,
}: {
  request: Request;
  env: Env;
}) => {
  if (!env.R2_BUCKET && !env.GITHUB_ASSETS_TOKEN) {
    return new Response("Missing R2_BUCKET binding", { status: 500 });
  }

  const allowed = await verifyAdminIfConfigured(request, env);
  if (!allowed) {
    return new Response("Forbidden", { status: 403 });
  }

  const { filename, base64 } = (await request.json()) as {
    filename: string;
    base64: string;
  };

  if (!filename || !base64) {
    return new Response("Missing filename or base64 payload", { status: 400 });
  }

  const safeName = filename.replace(/[^a-zA-Z0-9._-]/g, "");
  const path = `uploads/${safeName}`;

  if (env.R2_BUCKET) {
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) {
      bytes[i] = binary.charCodeAt(i);
    }
    await env.R2_BUCKET.put(path, bytes, {
      httpMetadata: {
        contentType: getContentType(safeName),
        cacheControl: "public, max-age=31536000, immutable",
      },
    });
    return Response.json({
      url: `${R2_PUBLIC_ORIGIN}/${path}`,
      path,
    });
  }

  const ghRes = await fetch(
    `https://api.github.com/repos/${GITHUB_OWNER}/${GITHUB_REPO}/contents/${path}`,
    {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${env.GITHUB_ASSETS_TOKEN}`,
        Accept: "application/vnd.github+json",
        "User-Agent": "rian-fernandez-atelier",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        message: `chore(cdn): upload ${safeName}`,
        content: base64,
        branch: "main",
      }),
    }
  );

  if (!ghRes.ok) {
    const errText = await ghRes.text();
    return new Response(`GitHub upload failed: ${errText}`, {
      status: ghRes.status,
    });
  }

  const cdnUrl = `https://cdn.jsdelivr.net/gh/${GITHUB_OWNER}/${GITHUB_REPO}@main/${path}`;
  return Response.json({ url: cdnUrl, path });
};
