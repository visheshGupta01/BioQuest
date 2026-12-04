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
      <main><ServicesBento /></main>
      <footer className="bg-[#041829] py-8 text-slate-400">
        <div className="mx-auto flex w-full max-w-7xl flex-col items-start justify-between gap-5 px-4 sm:px-6 md:flex-row md:items-center lg:px-8">
          <img className="w-44 brightness-0 invert opacity-90" src="/bioquest-logo.svg" alt="BioQuest Diagnostics" />
          <small className="text-xs">© 2026 BioQuest Diagnostics.</small>
        </div>
      </footer>
    </>
  );
}