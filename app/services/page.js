import Navbar from "../../components/layout/Navbar";
import ServicesBento from "../../components/home/ServicesBento";

export const metadata = {
  title: "Our Services | BioQuest Diagnostics",
  description: "Explore Pathology, Histopathology and Molecular Biology services at BioQuest Diagnostics."
};

export default function ServicesPage() {
  return (
    <>
      <Navbar />
      <main>
        <ServicesBento />
      </main>
      <footer className="footer">
        <div className="container">
          <img src="/bioquest-logo.svg" alt="BioQuest Diagnostics" />
          <small>© 2026 BioQuest Diagnostics.</small>
        </div>
      </footer>
    </>
  );
}
