import Navbar from "../../components/layout/Navbar";
import ServicesDetailed from "../../components/home/ServicesDetailed";
import Footer from "../../components/layout/Footer";

export const metadata = {
  title: "Diagnostic Services | BioQuest Diagnostics",
  description: "Explore BioQuest Diagnostics laboratory services, including Pathology, Histopathology and Molecular Biology."
};

export default function ServicesPage() {
  return (
    <>
      <Navbar />
      <ServicesDetailed />
      <Footer />
    </>
  );
}
