import Navbar from "../../components/layout/Navbar";
import ServicesDetailed from "../../components/home/ServicesDetailed";
import Footer from "../../components/layout/Footer";
import { getPublicSiteContent } from "../../lib/public-site-content";

export const dynamic = "force-dynamic";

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

export default async function ServicesPage() {
  let content = {};
  try { content = (await getPublicSiteContent()).content || {}; } catch (error) { console.error("Services page CMS content unavailable:", error); }
  return (
    <>
      <Navbar />
      <ServicesDetailed initialServices={content.detailedServices || content.services || []} />
      <Footer contact={content.contact || {}} />
    </>
  );
}
