import Navbar from "../../components/layout/Navbar";
import HealthPackagesPage from "../../components/home/HealthPackagesPage";
import Footer from "../../components/layout/Footer";
import { getPublicSiteContent } from "../../lib/public-site-content";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Preventive Health Checkup Packages",
  description: "Explore preventive health checkup packages at BioQuest Pathlabs. Compare package details and contact our team to confirm current availability.",
  alternates: { canonical: "/health-packages" },
  openGraph: {
    title: "Preventive Health Checkup Packages | BioQuest Pathlabs",
    description: "Explore preventive health checkup packages and enquire about current availability at BioQuest Pathlabs.",
    url: "/health-packages",
  },
};

export default async function HealthPackagesRoute() {
  let content = {};
  try { content = (await getPublicSiteContent()).content || {}; } catch (error) { console.error("Health packages CMS content unavailable:", error); }
  return (
    <>
      <Navbar />
      <main><HealthPackagesPage initialPackages={content.healthPackages || []} initialComparisonTable={content.healthPackageTable || {}} initialContact={content.contact || {}} /></main>
      <Footer contact={content.contact || {}} />
    </>
  );
}
