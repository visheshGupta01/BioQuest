"use client";

import { useState } from "react";

const links = [
  ["Discover", "/#discover"],
  ["Services", "/services"],
  ["Packages", "/#packages"],
  ["Home Collection", "/#collection"],
  ["For Doctors", "/#doctors"],
  ["Contact", "/#contact"],
];

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <>
      <div className="bg-bioquest-navy text-xs text-slate-200">
        <div className="mx-auto flex w-full max-w-7xl flex-col justify-between gap-1 px-4 py-2 sm:flex-row sm:px-6 lg:px-8">
          <span><strong className="text-bioquest-gold">New:</strong> Home sample collection now available in select locations</span>
          <span>Mon–Sat · 7:00 AM–8:00 PM</span>
        </div>
      </div>
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 shadow-sm backdrop-blur-xl transition-shadow duration-300 hover:shadow-md">
        <div className="mx-auto flex h-[72px] w-full max-w-7xl items-center justify-between gap-6 px-4 sm:px-6 lg:h-[82px] lg:px-8">
          <a className="shrink-0 transition-transform duration-300 hover:scale-[1.025]" href="/#home" aria-label="BioQuest Diagnostics home">
            <img className="w-[178px] sm:w-[205px] lg:w-[225px]" src="/bioquest-logo.svg" alt="BioQuest Diagnostics" />
          </a>
          <nav className="hidden items-center gap-5 text-sm font-semibold text-slate-600 lg:flex xl:gap-6" aria-label="Main navigation">
            {links.map(([label, href]) => <a key={label} className="transition-colors hover:text-bioquest-blue" href={href}>{label}</a>)}
            <a className="rounded-xl bg-bioquest-gold px-4 py-3 font-bold text-bioquest-navy shadow-sm transition duration-300 hover:-translate-y-1 hover:bg-amber-300 hover:shadow-lg" href="/#book">Book a Test <span aria-hidden="true">→</span></a>
          </nav>
          <button className="grid size-11 place-items-center rounded-xl border border-slate-200 text-2xl text-bioquest-navy transition hover:bg-bioquest-ice lg:hidden" type="button" aria-label={menuOpen ? "Close menu" : "Open menu"} aria-expanded={menuOpen} onClick={() => setMenuOpen((open) => !open)}>
            {menuOpen ? "×" : "☰"}
          </button>
        </div>
        {menuOpen && <nav className="animate-bq-menu border-t border-slate-100 bg-white px-4 py-3 shadow-lg lg:hidden" aria-label="Mobile navigation">
          <div className="mx-auto flex max-w-7xl flex-col gap-1">
            {links.map(([label, href]) => <a key={label} onClick={() => setMenuOpen(false)} className="rounded-lg px-3 py-3 text-sm font-semibold text-slate-700 hover:bg-bioquest-ice hover:text-bioquest-blue" href={href}>{label}</a>)}
            <a onClick={() => setMenuOpen(false)} className="mt-1 rounded-lg bg-bioquest-gold px-3 py-3 text-center text-sm font-bold text-bioquest-navy" href="/#book">Book a Test →</a>
          </div>
        </nav>}
      </header>
    </>
  );
}