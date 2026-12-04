import Navbar from "../../components/layout/Navbar";
import ServicesBento from "../../components/home/ServicesBento";
import Footer from "../../components/layout/Footer";

export const metadata = {
  title: "Our Services | BioQuest Diagnostics",
  description: "Explore Pathology, Histopathology and Molecular Biology services at BioQuest Diagnostics."
};

export default function ServicesPage() {
  return (
    <>
      <Navbar />
      <main><ServicesBento /></main>
      <Footer />
    </>
  );
}
