import Navbar from "../../components/layout/Navbar";
import ServicesDetailed from "../../components/home/ServicesDetailed";
import Footer from "../../components/layout/Footer";

export const metadata = {
  title: "Advanced Diagnostic Services | BioQuest Diagnostics",
  description: "Explore BioQuest Diagnostics services across Pathology, Histopathology and Molecular Biology. Contact our team to confirm test availability."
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
