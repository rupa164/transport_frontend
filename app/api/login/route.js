import adminSession from "@/lib/admin-session.cjs";

export async function POST(request) {
  let payload;
  try {
    payload = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const loginCode = process.env.LOGIN_CODE || (process.env.NODE_ENV === "production" ? "" : "1234");
  if (!/^\d{4}$/.test(loginCode)) {
    return Response.json({ error: "Login is not configured with a four-digit access code." }, { status: 500 });
  }

  if (!payload || typeof payload.code !== "string" || payload.code !== loginCode) {
    return Response.json({ error: "Invalid code" }, { status: 401 });
  }

  if (!adminSession.isSessionConfigured()) {
    return Response.json({ error: "Admin login is not configured on this server." }, { status: 500 });
  }

  const token = adminSession.createAdminSessionToken();
  return Response.json(
    { success: true },
    { headers: { "Set-Cookie": adminSession.createAdminSessionCookie(token) } }
  );
}
