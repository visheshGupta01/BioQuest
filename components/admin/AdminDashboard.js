"use client";

import { useEffect, useMemo, useState } from "react";
import { authClient } from "../../lib/auth-client";
import CrmWorkspace from "./CrmWorkspace";
import "./admin.css";

const initialContent = {
  hero: {
    eyebrow: "ADVANCED DIAGNOSTICS, PERSONAL CARE",
    heading: "Your Health • Our Priority",
    description: "Trusted diagnostics and accurate results, delivered with care.",
    primaryLabel: "Book a Test",
    primaryHref: "/#book",
    secondaryLabel: "Explore Services",
    secondaryHref: "/#services",
    image: "",
    imageAlt: "BioQuest diagnostic laboratory",
    trustLine: "Accurate results.",
    trustSubline: "Care you can count on.",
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
  { id: "crm", label: "CRM workspace", icon: "▣", group: "OPERATIONS" },
];

const sectionTitles = {
  hero: ["Hero section", "Manage the first message visitors see on your homepage."],
  about: ["About section", "Update your laboratory introduction and supporting image."],
  contact: ["Contact details", "Keep your public contact information accurate."],
  seo: ["SEO settings", "Control the metadata search engines use for your homepage."],
  crm: ["CRM workspace", "Manage enquiries, bookings and customer follow-ups."],
};

function Field({ label, value, onChange, multiline = false, hint }) {
  return (
    <label className="cms-field">
      <span>{label}</span>
      {multiline
        ? <textarea rows={4} value={value || ""} onChange={(e) => onChange(e.target.value)} />
        : <input value={value || ""} onChange={(e) => onChange(e.target.value)} />}
      {hint && <small>{hint}</small>}
    </label>
  );
}

function Overview({ onOpen, adminName, draftLoaded, publishedAt }) {
  return (
    <>
      <div className="cms-welcome">
        <div><span className="cms-kicker">BIOQUEST WEBSITE</span><h1>Welcome, {adminName || "Administrator"}</h1><p>Manage your website content from one organised workspace.</p></div>
        <div className="cms-welcome-mark">B<span>Q</span></div>
      </div>
      <div className="cms-stat-grid">
        <article className="cms-stat"><span>CONTENT SECTIONS</span><strong>4</strong><small>Available to edit</small></article>
        <article className="cms-stat"><span>PUBLISHED VERSION</span><strong>{publishedAt ? "Live" : "—"}</strong><small>{publishedAt ? new Date(publishedAt).toLocaleString() : "No CMS publish yet"}</small></article>
        <article className="cms-stat"><span>EDITOR STATUS</span><strong>{draftLoaded ? "Ready" : "Loading"}</strong><small>MongoDB-backed workspace</small></article>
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
      <div className="cms-note"><strong>Publishing safely</strong><p>Draft edits are stored separately from the live website. Only selecting Publish replaces the public version.</p></div>
    </>
  );
}

export default function AdminDashboard({ admin }) {
  const [active, setActive] = useState("overview");
  const [content, setContent] = useState(initialContent);
  const [publishedContent, setPublishedContent] = useState(null);
  const [draftLoaded, setDraftLoaded] = useState(false);
  const [publishedAt, setPublishedAt] = useState(null);
  const [saveState, setSaveState] = useState("loading");
  const [notice, setNotice] = useState("");
  const [mobileMenu, setMobileMenu] = useState(false);
  const [search, setSearch] = useState("");
  const [signingOut, setSigningOut] = useState(false);
  const [saving, setSaving] = useState(false);

  async function loadContent() {
    setSaveState("loading");
    try {
      const response = await fetch("/api/cms/content/admin", { cache: "no-store" });
      const data = await response.json();
      if (!response.ok || !data.success) throw new Error(data.message || "Could not load CMS content.");
      setContent({ ...initialContent, ...(data.draftSections || {}) });
      setPublishedContent(data.publishedSections);
      setPublishedAt(data.publishedAt);
      setDraftLoaded(true);
      setSaveState("saved");
      setNotice("");
    } catch (error) {
      setSaveState("error");
      setNotice(error.message || "Unable to load saved content.");
    }
  }

  useEffect(() => { loadContent(); }, []);

  async function save(action) {
    setSaving(true);
    setNotice("");
    try {
      const response = await fetch("/api/cms/content", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(action === "saveDraft"
          ? { action, sections: content }
          : { action }),
      });
      const data = await response.json();
      if (!response.ok || !data.success) throw new Error(data.message || "The CMS update failed.");
      setContent({ ...initialContent, ...(data.draftSections || content) });
      setPublishedContent(data.publishedSections);
      setPublishedAt(data.publishedAt);
      setSaveState("saved");
      setNotice(action === "publish" ? "Published successfully. The live homepage now uses this content." : "Draft saved to MongoDB. The live website has not changed.");
    } catch (error) {
      setSaveState("error");
      setNotice(error.message || "Unable to save changes.");
    } finally {
      setSaving(false);
    }
  }

  async function handleSignOut() {
    setSigningOut(true);
    try {
      await authClient.signOut();
    } finally {
      window.location.assign("/admin/login");
    }
  }

  const groups = useMemo(() => [...new Set(navigation.filter((item) => item.group !== "WORKSPACE").map((item) => item.group))], []);
  const update = (section, key, value) => {
    setContent((current) => ({ ...current, [section]: { ...current[section], [key]: value } }));
    setSaveState("unsaved");
    setNotice("");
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
          {active === "crm" ? <CrmWorkspace /> : active === "overview" ? <Overview onOpen={setActive} adminName={admin?.name} draftLoaded={draftLoaded} publishedAt={publishedAt} /> : (
            <>
              <div className="cms-page-heading"><div><span className="cms-kicker">CONTENT EDITOR</span><h1>{currentTitle?.[0]}</h1><p>{currentTitle?.[1]}</p></div><div className="cms-editor-actions"><span className="cms-save-state">{saveState === "saved" ? "✓ Saved" : saveState === "loading" ? "Loading…" : saveState === "error" ? "● Error" : "● Unsaved changes"}</span><button className="cms-button secondary" onClick={loadContent} disabled={saving}>Reload saved draft</button><button className="cms-button secondary" onClick={() => save("saveDraft")} disabled={saving || !draftLoaded}>{saving ? "Saving…" : "Save draft"}</button><button className="cms-button primary" onClick={() => save("publish")} disabled={saving || !draftLoaded || !content}>{saving ? "Working…" : "Publish"}</button></div></div>
              {notice && <div className="cms-note" role="status"><strong>{saveState === "error" ? "Action needed" : "CMS status"}</strong><p>{notice}</p></div>}
              <div className="cms-editor-layout">
                <section className="cms-panel cms-editor-panel">
                  <div className="cms-panel-heading"><div><h2>Content fields</h2><p>Changes are local until you select Save draft. Publishing is a separate action.</p></div><span className="cms-soft-tag">DRAFT</span></div>
                  {Object.entries(content[active] || {}).map(([key, value]) => <Field key={key} label={key.replace(/([A-Z])/g, " $1").replace(/^./, (s) => s.toUpperCase())} value={value} onChange={(next) => update(active, key, next)} multiline={["description"].includes(key)} hint={key.toLowerCase().includes("href") ? "Use a relative path such as /#book." : key === "image" ? "Use a public image URL or a path under /public." : undefined} />)}
                </section>
                <aside className="cms-panel cms-help-panel"><span className="cms-help-icon">✦</span><h3>Publishing workflow</h3><p>Saving a draft never changes the live homepage. Publish only after reviewing the updated content.</p><div className="cms-help-divider" /><strong>Current live version</strong><p>{publishedAt ? `Last published: ${new Date(publishedAt).toLocaleString()}` : "No content has been published from this CMS yet."}</p><strong>Good to know</strong><ul><li>Keep headings concise and clear.</li><li>Use descriptive image alt text.</li><li>Do not publish unverified patient claims.</li></ul><a href="/" target="_blank" rel="noreferrer">Open current website ↗</a></aside>
              </div>
            </>
          )}
        </div>
      </main>
    </div>
  );
}
