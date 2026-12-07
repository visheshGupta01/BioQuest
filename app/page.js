

import Navbar from "../components/layout/Navbar";
import Hero from "../components/home/Hero";
import HeroSlideshow from "../components/home/HeroSlideshow";
import TrustSection from "../components/home/TrustSection";
import ServicesBento from "../components/home/ServicesBento";
import WhyChooseUs from "../components/home/WhyChooseUs";
import HealthPackages from "../components/home/HealthPackages";
import HomeCollection from "../components/home/HomeCollection";
import BookingSection from "../components/home/BookingSection";
import PatientReviews from "../components/home/PatientReviews";
import Footer from "../components/layout/Footer";

export const metadata = {
  title: "BioQuest Diagnostics | Test Today • Healthier Tomorrow",
  description: "Explore BioQuest Diagnostics laboratory services, preventive health packages, home sample collection information and appointment enquiries.",
};

export default function Home() {
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <TrustSection />
        <HeroSlideshow />
        <ServicesBento />
        <WhyChooseUs />
        <HealthPackages />
        <HomeCollection />
        <BookingSection />
        <PatientReviews />
      </main>
      <Footer />
    </>
  );
}
