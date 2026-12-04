import Navbar from "../../components/layout/Navbar";
import HealthPackagesPage from "../../components/home/HealthPackagesPage";
import Footer from "../../components/layout/Footer";

export const metadata = {
  title: "Health Packages | BioQuest Diagnostics",
  description: "Explore six preventive health checkup packages from BioQuest Diagnostics, compare included tests and request an appointment.",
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
