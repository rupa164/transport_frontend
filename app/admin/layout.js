import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import adminSession from "@/lib/admin-session.cjs";

export const metadata = {
  title: "Admin Portal",
};

export const dynamic = "force-dynamic";

export default function AdminLayout({ children }) {
  const token = cookies().get(adminSession.adminSessionCookieName)?.value;
  if (!adminSession.isValidAdminSession(token)) redirect("/login");

  return children;
}
