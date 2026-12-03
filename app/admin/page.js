import AdminDashboard from "../../components/admin/AdminDashboard";

export const metadata = {
  title: "BioQuest CMS | Admin",
  robots: { index: false, follow: false },
};

export default function AdminPage() {
  return <AdminDashboard />;
}
