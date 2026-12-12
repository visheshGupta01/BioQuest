import Navbar from "../../components/layout/Navbar";
import AboutPage from "../../components/home/AboutPage";
import Footer from "../../components/layout/Footer";

export const metadata = {
  title: "About BioQuest Pathlabs",
  description: "Learn about BioQuest Pathlabs, our diagnostic laboratory approach, facilities and commitment to patient-focused testing.",
  alternates: { canonical: "/about" },
  openGraph: {
    title: "About BioQuest Pathlabs",
    description: "Learn about BioQuest Pathlabs and our patient-focused approach to diagnostic laboratory services.",
    url: "/about",
  },
};

export default function AboutRoute() {
  return <><Navbar /><AboutPage /><Footer /></>;
}
