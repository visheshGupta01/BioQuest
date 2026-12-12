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
import { withPostgres } from "../lib/postgres";
import { readStructuredSiteContent } from "../lib/site-content-db";

export const dynamic = "force-dynamic";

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

export default async function Home() {
  let services = [];
  let healthPackages = [];

  try {
    const content = await withPostgres(({ db }) => readStructuredSiteContent(db));
    services = Array.isArray(content.services) ? content.services : [];
    healthPackages = Array.isArray(content.healthPackages) ? content.healthPackages : [];
  } catch (error) {
    console.error("Homepage CMS content could not be loaded:", error);
  }

  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <TrustSection />
        <HeroSlideshow />
        <ServicesBento initialServices={services} />
        <WhyChooseUs />
        <HealthPackages initialPackages={healthPackages} />
        <HomeCollection />
        <BookingSection />
        <PatientReviews />
      </main>
      <Footer />
    </>
  );
}
