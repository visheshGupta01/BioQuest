import Navbar from "../../components/layout/Navbar";
import ContactPage from "../../components/home/ContactPage";
import Footer from "../../components/layout/Footer";
import { getPublicSiteContent } from "../../lib/public-site-content";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Contact Us",
  description: "Contact BioQuest Pathlabs for pathology tests, diagnostic services, preventive health packages and appointment enquiries.",
  alternates: { canonical: "/contact" },
  openGraph: {
    title: "Contact BioQuest Pathlabs",
    description: "Get in touch with BioQuest Pathlabs for diagnostic testing and appointment enquiries.",
    url: "/contact",
  },
};

export default async function ContactRoute() {
  let contact = {};
  try { contact = (await getPublicSiteContent()).content?.contact || {}; } catch (error) { console.error("Contact page CMS content unavailable:", error); }
  return <><Navbar /><ContactPage initialContact={contact} /><Footer contact={contact} /></>;
}
