import Navbar from "../../components/layout/Navbar";
import AboutPage from "../../components/home/AboutPage";
import Footer from "../../components/layout/Footer";
import { getPublicSiteContent } from "../../lib/public-site-content";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "About Us",
  description: "Learn about BioQuest Pathlabs, our diagnostic laboratory approach, facilities and commitment to patient-focused testing.",
  alternates: { canonical: "/about" },
  openGraph: {
    title: "About BioQuest Pathlabs",
    description: "Learn about BioQuest Pathlabs and our patient-focused approach to diagnostic laboratory services.",
    url: "/about",
  },
};

export default async function AboutRoute() {
  let content = {};
  try { content = (await getPublicSiteContent()).content || {}; } catch (error) { console.error("About page CMS content unavailable:", error); }
  return <><Navbar /><AboutPage initialGallery={content.aboutGallery || []} /><Footer contact={content.contact || {}} /></>;
}
