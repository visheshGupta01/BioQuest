"use client";

import { useEffect, useMemo, useState } from "react";

const sections = [
  { key: "healthPackages", label: "Health Packages", description: "Package name, price, description, tests and display settings.", sample: [{ name: "Essential Health Checkup", price: "", description: "Routine health monitoring package.", tests: ["Complete Blood Count", "Blood Sugar"], image: "", featured: true, visible: true }] },
  { key: "services", label: "Services", description: "Diagnostic service details, category, image and features.", sample: [{ name: "Pathology", description: "Blood, urine and other sample testing.", category: "Diagnostics", image: "/images/services/path.jpeg", features: [], visible: true }] },
  { key: "reviews", label: "Reviews", description: "Only publish reviews you have permission to display. Keep patient information minimal.", sample: [{ name: "Patient", text: "Add an approved patient review here.", rating: 5, date: "", approved: false, featured: false }] },
  { key: "trustStats", label: "Trust Statistics", description: "Use verified figures only. Leave this list empty until figures are confirmed.", sample: [{ value: "12000", suffix: "+", label: "Tests completed", description: "", visible: false, order: 1 }] },
  { key: "contact", label: "Contact Details & Hours", description: "Contact channels, address, map link and day-wise opening hours.", sample: { phone: "", whatsapp: "", email: "", address: "", mapUrl: "", hoursNote: "", openingHours: [{ day: "Monday", open: "09:00", close: "18:00", closed: false }] } },
];

const emptyContent = {
  healthPackages: [], services: [], reviews: [], trustStats: [],
  contact: { phone: "", whatsapp: "", email: "", address: "", mapUrl: "", hoursNote: "", openingHours: ["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"].map((day) => ({ day, open: "", close: "", closed: false })) }
};

export default function WebsiteContentManager() {
  const [content, setContent] = useState(emptyContent);
  const [active, setActive] = useState("healthPackages");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [draft, setDraft] = useState("");

  const section = useMemo(() => sections.find((item) => item.key === active), [active]);

  useEffect(() => {
    let alive = true;
    fetch("/api/admin/site-content", { cache: "no-store" })
      .then(async (response) => {
        const result = await response.json();
        if (!response.ok || !result.success) throw new Error(result.message || "Could not load content.");
        if (alive) {
          const next = { ...emptyContent, ...result.content };
          setContent(next);
          setDraft(JSON.stringify(next[active], null, 2));
        }
      })
      .catch((e) => { if (alive) setError(e.message); })
      .finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, []);

  useEffect(() => {
    setDraft(JSON.stringify(content[active], null, 2));
  }, [active, content]);

  function saveDraft() {
    setError("");
    try {
      const parsed = JSON.parse(draft);
      if (active === "contact" ? (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) : !Array.isArray(parsed)) {
        throw new Error(active === "contact" ? "Contact details must be a JSON object." : "This section must be a JSON array.");
      }
      setContent((current) => ({ ...current, [active]: parsed }));
      setNotice("Section validated locally. Save all changes to publish them.");
    } catch (e) { setError(`Invalid JSON: ${e.message}`); }
  }

  async function saveAll() {
    let parsed;
    try {
      parsed = JSON.parse(draft);
      if (active === "contact" ? (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) : !Array.isArray(parsed)) {
        throw new Error(active === "contact" ? "Contact details must be a JSON object." : "This section must be a JSON array.");
      }
    } catch (e) { setError(`Fix the current section first: ${e.message}`); return; }
    const payload = { ...content, [active]: parsed };
    setSaving(true); setError(""); setNotice("");
    try {
      const response = await fetch("/api/admin/site-content", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ content: payload }) });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.message || "Save failed.");
      setContent({ ...emptyContent, ...result.content });
      setNotice("Website content saved. Public content API is now updated.");
    } catch (e) { setError(e.message); }
    finally { setSaving(false); }
  }

  const itemCount = (key) => key === "contact" ? "Contact information and opening hours" : `${content[key]?.length || 0} item(s)`;

  return <div className="crm-workspace">
    <div className="crm-heading">
      <div><span className="cms-kicker">PUBLIC WEBSITE MANAGEMENT</span><h1>Website content</h1><p>Manage the information displayed across BioQuest’s public website.</p></div>
      <div className="crm-heading-actions"><a className="cms-button secondary" href="/" target="_blank" rel="noreferrer">↗ View website</a><button className="cms-button primary" onClick={saveAll} disabled={loading || saving}>{saving ? "Saving…" : "Save & publish"}</button></div>
    </div>
    <div className="crm-privacy-note"><strong>Publishing note</strong><span>Only publish accurate, approved information. Reviews must have permission; trust figures and opening hours must be verified before going live.</span></div>
    {error && <div className="crm-alert error" role="alert">{error}</div>}
    {notice && <div className="crm-alert success" role="status">{notice}</div>}
    <div className="site-content-layout">
      <nav className="site-content-nav" aria-label="Website content sections">
        {sections.map((item) => <button key={item.key} className={active === item.key ? "active" : ""} onClick={() => setActive(item.key)}><strong>{item.label}</strong><small>{itemCount(item.key)}</small></button>)}
      </nav>
      <section className="cms-panel site-content-editor">
        <div className="cms-panel-heading"><div><h2>{section.label}</h2><p>{section.description}</p></div><span className="cms-soft-tag">{active === "contact" ? "OBJECT" : "ARRAY"}</span></div>
        {loading ? <p className="crm-muted">Loading saved content…</p> : <>
          <label className="crm-detail-field"><span>Content data (JSON)</span><textarea className="site-content-json" spellCheck="false" value={draft} onChange={(e) => setDraft(e.target.value)} /></label>
          <div className="site-content-actions"><button className="cms-button secondary" onClick={() => setDraft(JSON.stringify(section.sample, null, 2))}>Load example structure</button><button className="cms-button secondary" onClick={saveDraft}>Validate section</button><button className="cms-button primary" onClick={saveAll} disabled={saving}>{saving ? "Saving…" : "Save & publish"}</button></div>
          <p className="site-content-help">Edit the JSON fields, then validate and save. Set <code>visible: true</code> or <code>approved: true</code> where supported to mark content for public display. The public read endpoint is <code>/api/public/site-content</code>.</p>
        </>}
      </section>
    </div>
  </div>;
}
