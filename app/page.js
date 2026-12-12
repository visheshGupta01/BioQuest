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
  title: "Diagnostic Laboratory & Pathology Testing",
  description: "BioQuest Pathlabs offers diagnostic laboratory services, pathology testing and preventive health checkup packages. Explore services and enquire about appointments.",
  alternates: { canonical: "/" },
  openGraph: {
    title: "BioQuest Pathlabs | Diagnostic Laboratory & Pathology Testing",
    description: "Explore diagnostic laboratory services, pathology testing and preventive health checkup packages from BioQuest Pathlabs.",
    url: "/",
  },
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
