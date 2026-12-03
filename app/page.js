import Navbar from "../components/layout/Navbar";
import LogoIntro from "../components/logo/LogoIntro";
import Hero from "../components/home/Hero";
import HeroSlideshow from "../components/home/HeroSlideshow";
import TrustSection from "../components/home/TrustSection";
import ServicesBento from "../components/home/ServicesBento";
import HealthPackages from "../components/home/HealthPackages";
import HomeCollection from "../components/home/HomeCollection";
import BookingSection from "../components/home/BookingSection";
import PatientReviews from "../components/home/PatientReviews";
import ContactSection from "../components/home/ContactSection";
import { getPublishedHomepageContent } from "../lib/cms-content";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  const content = await getPublishedHomepageContent();
  const seo = content?.seo || {};
  return {
    title: seo.title || "BioQuest Diagnostics | Test Today • Healthier Tomorrow",
    description: seo.description || "Book diagnostic tests and health checkup packages with BioQuest Diagnostics.",
    keywords: seo.keywords || "diagnostics, pathology lab, health checkup",
  };
}

export default async function Home() {
  const content = await getPublishedHomepageContent();

  return (
    <>
      <Navbar />
      <main>
        <LogoIntro />
        <Hero content={content?.hero} />
        <TrustSection />
        <HeroSlideshow />
        <ServicesBento />
        <HealthPackages />
        <HomeCollection />
        <BookingSection />
        <PatientReviews />
        <ContactSection />
      </main>
      <footer className="footer">
        <div className="container">
          <img src="/bioquest-logo.svg" alt="BioQuest Diagnostics" />
          <small>© 2026 BioQuest Diagnostics. Placeholder content for launch planning. · Privacy · Terms</small>
        </div>
      </footer>
      <a className="whatsapp" href="https://wa.me/910000000000" aria-label="WhatsApp">◔</a>
    </>
  );
}
