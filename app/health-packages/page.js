import Navbar from "../../components/layout/Navbar";
import HealthPackagesPage from "../../components/home/HealthPackagesPage";
import Footer from "../../components/layout/Footer";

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

export default function HealthPackagesRoute() {
  return (
    <>
      <Navbar />
      <main><HealthPackagesPage /></main>
      <Footer />
    </>
  );
}
