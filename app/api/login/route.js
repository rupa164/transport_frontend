import adminSession from "@/lib/admin-session.cjs";

export async function POST(request) {
  let payload;
  try {
    payload = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON" }, { status: 400 });
  }

  if (!payload || typeof payload.code !== "string" || !/^\d{4}$/.test(payload.code)) {
    return Response.json({ error: "Enter the 4-digit access code." }, { status: 400 });
  }

  const backendApiUrl = process.env.BACKEND_API_URL
    || (process.env.NODE_ENV === "production"
      ? "https://transport-backend-sigma.vercel.app"
      : "http://localhost:4000");

  if (!adminSession.isSessionConfigured()) {
    return Response.json({ error: "Admin login is not configured on this server." }, { status: 500 });
  }

  let backendResponse;
  try {
    backendResponse = await fetch(new URL("/api/login", backendApiUrl), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code: payload.code }),
      cache: "no-store",
    });
  } catch {
    return Response.json({ error: "Could not reach the backend login service." }, { status: 502 });
  }

  let backendResult;
  try {
    backendResult = await backendResponse.json();
  } catch {
    return Response.json({ error: "The backend login service returned an invalid response." }, { status: 502 });
  }

  if (!backendResponse.ok) {
    const error = backendResult && typeof backendResult.error === "string"
      ? backendResult.error
      : "Login failed.";
    return Response.json(
      { error },
      { status: backendResponse.status }
    );
  }

  if (!backendResult || typeof backendResult !== "object" || backendResult.success !== true) {
    return Response.json({ error: "The backend login service returned an invalid response." }, { status: 502 });
  }

  const token = adminSession.createAdminSessionToken();
  return Response.json(
    { success: true },
    { headers: { "Set-Cookie": adminSession.createAdminSessionCookie(token) } }
  );
}
