import Navbar from "../../components/layout/Navbar";
import ContactPage from "../../components/home/ContactPage";
import Footer from "../../components/layout/Footer";

export const metadata = {
  title: "Contact BioQuest Pathlabs",
  description: "Contact BioQuest Pathlabs for pathology tests, diagnostic services, preventive health packages and appointment enquiries.",
  alternates: { canonical: "/contact" },
  openGraph: {
    title: "Contact BioQuest Pathlabs",
    description: "Get in touch with BioQuest Pathlabs for diagnostic testing and appointment enquiries.",
    url: "/contact",
  },
};

export default function ContactRoute() {
  return <><Navbar /><ContactPage /><Footer /></>;
}
