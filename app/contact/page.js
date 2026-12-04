import Navbar from "../../components/layout/Navbar";
import ContactPage from "../../components/home/ContactPage";
import Footer from "../../components/layout/Footer";

export const metadata = {
  title: "Contact Us | BioQuest Diagnostics",
  description: "Contact BioQuest Diagnostics in Bariyatu, Ranchi for diagnostic tests, health packages and appointment enquiries.",
};

export default function ContactRoute() {
  return <><Navbar /><ContactPage /><Footer /></>;
}
