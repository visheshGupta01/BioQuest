import { headers } from "next/headers";
import { redirect } from "next/navigation";
import AdminDashboard from "../../components/admin/AdminDashboard";
import { getAdminSession } from "../../lib/admin-auth";

export const metadata = {
  title: "BioQuest CMS | Admin",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const session = await getAdminSession(await headers());
  if (!session) redirect("/admin/login");

  return <AdminDashboard admin={session.user} />;
}
