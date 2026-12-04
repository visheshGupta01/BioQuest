"use client";
export default function Navbar() {
  return (
    <>
      <div className="topbar">
        <div className="container">
          <span>
            <strong>New:</strong> Home sample collection now available in select
            locations
          </span>
          <span>Mon–Sat · 7:00 AM–8:00 PM</span>
        </div>
      </div>
      <header>
        <div className="container nav">
          <a className="brand" href="/#home">
            <img src="/logo.png" alt="BioQuest Diagnostics" />
          </a>
          <nav className="navlinks">
            <a href="/#discover">Discover</a>
            <a href="/services">Services</a>
            <a href="/#packages">Packages</a>
            <a href="/#collection">Home Collection</a>
            <a href="/#doctors">For Doctors</a>
            <a href="/#contact">Contact</a>
            <a href="/#book" className="navcta">
              Book a Test →
            </a>
          </nav>
          <button className="menu" aria-label="Open menu">
            ☰
          </button>
        </div>
      </header>
    </>
  );
}
