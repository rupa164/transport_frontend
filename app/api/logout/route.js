import adminSession from "@/lib/admin-session.cjs";

export async function POST(request) {
  return new Response(null, {
    status: 303,
    headers: {
      Location: new URL("/login", request.url).toString(),
      "Set-Cookie": adminSession.clearAdminSessionCookie(),
    },
  });
}
