import Navbar from "../../components/layout/Navbar";
import ServicesDetailed from "../../components/home/ServicesDetailed";
import Footer from "../../components/layout/Footer";

export const metadata = {
  title: "Diagnostic & Pathology Laboratory Services",
  description: "Explore diagnostic laboratory services at BioQuest Pathlabs, including pathology and specialist testing. Contact our team to confirm test availability.",
  alternates: { canonical: "/services" },
  openGraph: {
    title: "Diagnostic & Pathology Laboratory Services | BioQuest Pathlabs",
    description: "Explore laboratory testing and diagnostic services at BioQuest Pathlabs.",
    url: "/services",
  },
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
