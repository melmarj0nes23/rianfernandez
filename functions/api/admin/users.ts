interface Env {
  CLERK_SECRET_KEY?: string;
}

async function verifyAdmin(request: Request, env: Env): Promise<boolean> {
  const auth = request.headers.get("Authorization") || "";
  const token = auth.replace(/^Bearer\s+/i, "");
  if (!token || !env.CLERK_SECRET_KEY) return false;
  // Decode JWT payload (sub) and verify role via Clerk Backend API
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
  if (!env.CLERK_SECRET_KEY) {
    return new Response("Missing CLERK_SECRET_KEY", { status: 500 });
  }
  const isAdmin = await verifyAdmin(request, env);
  if (!isAdmin) return new Response("Forbidden", { status: 403 });

  const res = await fetch("https://api.clerk.com/v1/users?limit=50", {
    headers: { Authorization: `Bearer ${env.CLERK_SECRET_KEY}` },
  });
  const rawUsers = (await res.json()) as Array<{
    id: string;
    first_name: string | null;
    last_name: string | null;
    email_addresses: Array<{ email_address: string }>;
    public_metadata?: { role?: string };
    created_at: number;
  }>;

  const users = rawUsers.map((u) => ({
    id: u.id,
    firstName: u.first_name,
    lastName: u.last_name,
    email: u.email_addresses?.[0]?.email_address || "",
    role: u.public_metadata?.role || "client",
    createdAt: u.created_at,
  }));

  return Response.json({ users });
};

export const onRequestPatch = async ({
  request,
  env,
}: {
  request: Request;
  env: Env;
}) => {
  if (!env.CLERK_SECRET_KEY) {
    return new Response("Missing CLERK_SECRET_KEY", { status: 500 });
  }
  const isAdmin = await verifyAdmin(request, env);
  if (!isAdmin) return new Response("Forbidden", { status: 403 });

  const { userId, role } = (await request.json()) as {
    userId: string;
    role: string;
  };
  const res = await fetch(`https://api.clerk.com/v1/users/${userId}/metadata`, {
    method: "PATCH",
    headers: {
      Authorization: `Bearer ${env.CLERK_SECRET_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ public_metadata: { role } }),
  });

  if (!res.ok) return new Response("Failed to update role", { status: 500 });
  return Response.json({ ok: true });
};
