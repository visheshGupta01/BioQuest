import Navbar from "../components/layout/Navbar";
import LogoIntro from "../components/logo/LogoIntro";
import Hero from "../components/home/Hero";
import HeroSlideshow from "../components/home/HeroSlideshow";
import TrustSection from "../components/home/TrustSection";
import ExistingSections from "../components/home/ExistingSections";
import ServicesBento from "../components/home/ServicesBento";
export default function Home() {
  return (
    <>
      <Navbar />
      <main>
        <LogoIntro />
        <Hero />
              <TrustSection />
        <HeroSlideshow />
                    <ServicesBento />
              
        <ExistingSections />
      </main>
      <footer className="footer">
        <div className="container">
          <img src="/bioquest-logo.svg" alt="BioQuest Diagnostics" />
          <small>
            © 2026 BioQuest Diagnostics. Placeholder content for launch
            planning. · Privacy · Terms
          </small>
        </div>
      </footer>
      <a
        className="whatsapp"
        href="https://wa.me/910000000000"
        aria-label="WhatsApp"
      >
        ◔
      </a>
    </>
  );
}
