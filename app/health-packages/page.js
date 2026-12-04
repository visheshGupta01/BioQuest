import Navbar from "../../components/layout/Navbar";
import HealthPackages from "../../components/home/HealthPackages";
import Footer from "../../components/layout/Footer";

export const metadata = {
  title: "Health Packages | BioQuest Diagnostics",
  description: "Explore preventive health checkup packages from BioQuest Diagnostics."
};

export default function HealthPackagesPage() {
  return (
    <>
      <Navbar />
      <main><HealthPackages showMoreLink={false} /></main>
      <Footer />
    </>
  );
}
