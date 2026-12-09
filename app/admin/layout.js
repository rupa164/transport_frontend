import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import adminSession from "@/lib/admin-session.cjs";

export const metadata = {
  title: "Admin Portal",
};

export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }) {
  const cookieStore = await cookies();
  const token = cookieStore.get(adminSession.adminSessionCookieName)?.value;
  if (!adminSession.isValidAdminSession(token)) redirect("/login");

  return children;
}
