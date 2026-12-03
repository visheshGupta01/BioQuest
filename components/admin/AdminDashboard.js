"use client";

import { useMemo, useState } from "react";
import { authClient } from "../../lib/auth-client";
import "./admin.css";

const initialContent = {
  hero: {
    eyebrow: "ADVANCED DIAGNOSTICS, PERSONAL CARE",
    heading: "Your Health, Our Priority",
    description: "Trusted diagnostics and accurate results, delivered with care.",
    primaryLabel: "Book a Test",
    primaryHref: "/#book",
    secondaryLabel: "Explore Services",
    secondaryHref: "/#services",
  },
  about: {
    eyebrow: "ABOUT BIOQUEST",
    heading: "Care that begins with clarity",
    description: "We combine dependable diagnostic processes with a patient-first experience.",
    image: "/images/about-lab.jpg",
  },
  contact: {
    phone: "+91 00000 00000",
    email: "hello@bioquest.example",
    address: "Add your laboratory address",
    hours: "Monday – Saturday · 7:00 AM – 7:00 PM",
  },
  seo: {
    title: "BioQuest Diagnostics | Test Today • Healthier Tomorrow",
    description: "Book diagnostic tests and health checkup packages with BioQuest Diagnostics.",
    keywords: "diagnostics, pathology lab, health checkup",
  },
};

const navigation = [
  { id: "overview", label: "Overview", icon: "▦", group: "WORKSPACE" },
  { id: "hero", label: "Hero section", icon: "⌂", group: "WEBSITE CONTENT" },
  { id: "about", label: "About section", icon: "▤", group: "WEBSITE CONTENT" },
  { id: "contact", label: "Contact details", icon: "⌖", group: "WEBSITE CONTENT" },
  { id: "seo", label: "SEO settings", icon: "⌕", group: "WEBSITE CONTENT" },
];

const sectionTitles = {
  hero: ["Hero section", "Manage the first message visitors see on your homepage."],
  about: ["About section", "Update your laboratory introduction and supporting image."],
  contact: ["Contact details", "Keep your public contact information accurate."],
  seo: ["SEO settings", "Control the metadata search engines use for your homepage."],
};

function Field({ label, value, onChange, multiline = false, hint }) {
  return (
    <label className="cms-field">
      <span>{label}</span>
      {multiline ? <textarea rows={4} value={value || ""} onChange={(e) => onChange(e.target.value)} /> :
        <input value={value || ""} onChange={(e) => onChange(e.target.value)} />}
      {hint && <small>{hint}</small>}
    </label>
  );
}

function Overview({ onOpen, adminName }) {
  return (
    <>
      <div className="cms-welcome">
        <div><span className="cms-kicker">BIOQUEST WEBSITE</span><h1>Welcome, {adminName || "Administrator"}</h1><p>Manage your website content from one organised workspace.</p></div>
        <div className="cms-welcome-mark">B<span>Q</span></div>
      </div>
      <div className="cms-stat-grid">
        <article className="cms-stat"><span>CONTENT SECTIONS</span><strong>4</strong><small>Ready to configure</small></article>
        <article className="cms-stat"><span>PUBLISHED PAGES</span><strong>1</strong><small>Homepage structure</small></article>
        <article className="cms-stat"><span>DRAFT CHANGES</span><strong>0</strong><small>Local preview state</small></article>
      </div>
      <section className="cms-panel">
        <div className="cms-panel-heading"><div><h2>Website content</h2><p>Choose a section to edit its content.</p></div><span className="cms-soft-tag">CMS WORKSPACE</span></div>
        <div className="cms-content-list">
          {[
            ["hero", "Homepage hero", "Main heading, description and calls to action", "Homepage"],
            ["about", "About BioQuest", "Introduction, supporting copy and image", "Homepage"],
            ["contact", "Contact information", "Phone, email, address and opening hours", "Global"],
            ["seo", "Search engine settings", "Homepage title and meta description", "SEO"],
          ].map(([id, title, desc, tag]) => <button className="cms-content-row" key={id} onClick={() => onOpen(id)}><span className="cms-row-icon">{id === "hero" ? "⌂" : id === "about" ? "▤" : id === "contact" ? "⌖" : "⌕"}</span><span className="cms-row-copy"><strong>{title}</strong><small>{desc}</small></span><span className="cms-row-tag">{tag}</span><span className="cms-row-arrow">→</span></button>)}
        </div>
      </section>
      <div className="cms-note"><strong>Setup status</strong><p>Administrator authentication is enabled. The editor still uses local preview state; database-backed editing and publishing are the next CMS step.</p></div>
    </>
  );
}

export default function AdminDashboard({ admin }) {
  const [active, setActive] = useState("overview");
  const [content, setContent] = useState(initialContent);
  const [saved, setSaved] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [search, setSearch] = useState("");
  const [signingOut, setSigningOut] = useState(false);

  async function handleSignOut() {
    setSigningOut(true);
    await authClient.signOut();
    window.location.assign("/admin/login");
  }

  const groups = useMemo(() => [...new Set(navigation.filter((item) => item.group !== "WORKSPACE").map((item) => item.group))], []);
  const update = (section, key, value) => {
    setContent((current) => ({ ...current, [section]: { ...current[section], [key]: value } }));
    setSaved(false);
  };
  const currentTitle = sectionTitles[active];

  return (
    <div className="cms-shell">
      <aside className={`cms-sidebar ${mobileMenu ? "is-open" : ""}`}>
        <a href="/" className="cms-brand"><span className="cms-brand-symbol">B</span><span><strong>BIOQUEST</strong><small>CONTENT STUDIO</small></span></a>
        <div className="cms-workspace"><span className="cms-workspace-dot" /> BioQuest Diagnostics <span>⌄</span></div>
        <nav className="cms-nav">
          <span className="cms-nav-label">WORKSPACE</span>
          <button className={active === "overview" ? "active" : ""} onClick={() => { setActive("overview"); setMobileMenu(false); }}><i>▦</i>Overview</button>
          {groups.map((group) => <div className="cms-nav-group" key={group}><span className="cms-nav-label">{group}</span>{navigation.filter((item) => item.group === group).map((item) => <button key={item.id} className={active === item.id ? "active" : ""} onClick={() => { setActive(item.id); setMobileMenu(false); }}><i>{item.icon}</i>{item.label}</button>)}</div>)}
        </nav>
        <div className="cms-sidebar-bottom"><div className="cms-avatar">{(admin?.name || "A").charAt(0).toUpperCase()}</div><div><strong>{admin?.name || "Administrator"}</strong><small>{admin?.email}</small></div></div>
      </aside>

      <main className="cms-main">
        <header className="cms-topbar">
          <button className="cms-mobile-toggle" onClick={() => setMobileMenu(!mobileMenu)} aria-label="Toggle navigation">☰</button>
          <div className="cms-breadcrumb">BioQuest <span>/</span> {active === "overview" ? "Overview" : sectionTitles[active]?.[0]}</div>
          <div className="cms-top-actions"><label className="cms-search">⌕ <input placeholder="Search content" value={search} onChange={(e) => setSearch(e.target.value)} /></label><a href="/" target="_blank" rel="noreferrer" className="cms-view-site">View website ↗</a><button className="cms-button secondary cms-signout" onClick={handleSignOut} disabled={signingOut}>{signingOut ? "Signing out…" : "Sign out"}</button></div>
        </header>

        <div className="cms-page">
          {active === "overview" ? <Overview onOpen={setActive} adminName={admin?.name} /> : (
            <>
              <div className="cms-page-heading"><div><span className="cms-kicker">CONTENT EDITOR</span><h1>{currentTitle?.[0]}</h1><p>{currentTitle?.[1]}</p></div><div className="cms-editor-actions"><span className={saved ? "cms-save-state saved" : "cms-save-state"}>{saved ? "✓ Changes saved locally" : "● Unsaved changes"}</span><button className="cms-button secondary" onClick={() => { setContent(initialContent); setSaved(false); }}>Reset</button><button className="cms-button primary" onClick={() => setSaved(true)}>Save local preview</button></div></div>
              <div className="cms-editor-layout">
                <section className="cms-panel cms-editor-panel">
                  <div className="cms-panel-heading"><div><h2>Content fields</h2><p>Changes are held in this editor preview for now; database publishing is not connected yet.</p></div><span className="cms-soft-tag">DRAFT</span></div>
                  {Object.entries(content[active]).map(([key, value]) => <Field key={key} label={key.replace(/([A-Z])/g, " $1").replace(/^./, (s) => s.toUpperCase())} value={value} onChange={(next) => update(active, key, next)} multiline={["description"].includes(key)} hint={key.toLowerCase().includes("href") ? "Use a relative path such as /#book." : undefined} />)}
                </section>
                <aside className="cms-panel cms-help-panel"><span className="cms-help-icon">✦</span><h3>Publishing workflow</h3><p>Review content carefully before it goes live. The connected version will support drafts, preview and publish actions.</p><div className="cms-help-divider" /><strong>Good to know</strong><ul><li>Keep headings concise and clear.</li><li>Use descriptive image alt text.</li><li>Do not publish unverified patient claims.</li></ul><a href="/" target="_blank" rel="noreferrer">Open current website ↗</a></aside>
              </div>
            </>
          )}
        </div>
      </main>
    </div>
  );
}
