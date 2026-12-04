import Navbar from "../../components/layout/Navbar";
import AboutPage from "../../components/home/AboutPage";
import Footer from "../../components/layout/Footer";

export const metadata = {
  title: "About Us | BioQuest Diagnostics",
  description: "Learn about BioQuest Diagnostics, its diagnostic departments, patient-focused approach, mission and vision.",
};

export default function AboutRoute() {
  return <><Navbar /><AboutPage /><Footer /></>;
}
