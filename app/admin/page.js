import { headers } from "next/headers";
import { redirect } from "next/navigation";
import CrmWorkspace from "../../components/admin/CrmWorkspace";
import { getAdminSession } from "../../lib/admin-auth";

export const metadata = {
  title: "BioQuest CRM | Admin",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const session = await getAdminSession(await headers());
  if (!session) redirect("/admin/login");
  return <main style={{ minHeight: "100vh", background: "#f6f8fb", padding: "32px clamp(14px, 4vw, 48px)" }}><CrmWorkspace /></main>;
}
