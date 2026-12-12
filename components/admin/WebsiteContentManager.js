"use client";

import { useEffect, useMemo, useState } from "react";

const sections = [
  { key: "healthPackages", label: "Health Packages", description: "Create and maintain the packages visitors can explore.", addLabel: "Add package" },
  { key: "services", label: "Services", description: "Manage diagnostic service descriptions and supporting details.", addLabel: "Add service" },
  { key: "reviews", label: "Reviews", description: "Add patient feedback. A review appears publicly only after approval.", addLabel: "Add review" },
  { key: "trustStats", label: "Trust Section Analytics", description: "Manage the homepage trust metrics. Publish only verified figures; hidden metrics stay in the dashboard.", addLabel: "Add metric" },
  { key: "aboutGallery", label: "About Lab Images", description: "Upload and manage real BioQuest laboratory and infrastructure photographs.", addLabel: "Add lab image" },
  { key: "slideshowImages", label: "Homepage Slideshow", description: "Upload, order and publish the images in the homepage highlights slideshow.", addLabel: "Add slide" },
  { key: "contact", label: "Opening Hours & Contact", description: "Manage weekly opening hours displayed on the homepage footer and contact page, alongside contact details." },
];

const itemFields = {
  healthPackages: [
    ["name", "Package name", "text", true], ["price", "Price", "text"],
    ["description", "Description", "textarea", true], ["benefits", "Health benefits", "textarea"],
    ["suitable", "Who should consider this package", "textarea"],
    ["tests", "Included tests (one per line)", "list"],
    ["duration", "Estimated visit duration", "text"],
    ["includedServices", "Other inclusions / services (one per line)", "list"],
    ["imageAlt", "Image alt text", "text"], ["image", "Image path or URL", "text"],
    ["featured", "Feature on homepage", "checkbox"], ["order", "Display order", "number"], ["visible", "Show on website", "checkbox"]
  ],
  services: [
    ["id", "URL ID (unique, e.g. pathology)", "text", true], ["name", "Service / diagnostic category name", "text", true],
    ["headline", "Headline", "text"], ["description", "Description", "textarea", true],
    ["intro", "Detailed description", "textarea"], ["detail", "Detailed explanation / methodology", "textarea"],
    ["areas", "What it helps detect or assess (one per line)", "list"],
    ["tests", "Available tests / investigations (one per line)", "list"],
    ["benefits", "Diagnostic benefits (one per line)", "list"], ["features", "Key highlights (one per line)", "list"],
    ["alt", "Image description (alt text)", "text"],
    ["image", "Image path or URL", "text"], ["order", "Display order", "number"], ["visible", "Show on website", "checkbox"]
  ],
  reviews: [
    ["name", "Display name", "text", true], ["rating", "Rating (1–5)", "number"], ["date", "Review date", "date"],
    ["text", "Review text", "textarea", true], ["approved", "Approved for public display", "checkbox"]
  ],
  trustStats: [
    ["value", "Value (number)", "number", true], ["suffix", "Suffix (e.g. + or %)", "text"], ["label", "Label", "text", true],
    ["description", "Description", "textarea"], ["order", "Display order", "number"], ["visible", "Show on website", "checkbox"]
  ],
  aboutGallery: [["title", "Image title", "text", true]],
  slideshowImages: [["title", "Slide title (optional)", "text"], ["alt", "Accessible image description (optional)", "text"], ["order", "Display order", "number"], ["visible", "Show on homepage", "checkbox"]],
  whyChooseFeatures: [["icon", "Icon key (flask, map, users, microscope, calendar, heart)", "text"], ["title", "Feature title", "text", true], ["description", "Feature description", "textarea", true]],
  detailedServices: [["id", "URL id (unique)", "text", true], ["name", "Category name", "text", true], ["headline", "Headline", "text"], ["alt", "Image alt text", "text"], ["image", "Image path or URL", "text"], ["intro", "Introduction", "textarea", true], ["detail", "Detailed description", "textarea"], ["areas", "What it helps detect or assess (one per line)", "list"], ["tests", "Key tests (one per line)", "list"], ["benefits", "Diagnostic benefits (one per line)", "list"]]
};

const emptyContent = {
  healthPackages: [],
  services: [],
  reviews: [],
  trustStats: [],
  aboutGallery: [],
  slideshowImages: [],
  whyChooseFeatures: [],
  detailedServices: [],
  contact: {
    weeklyHours: { open: "", close: "", closed: false },
    sundayHours: { open: "", close: "", closed: false }
  }
};

function mergeServiceContent(services = [], detailedServices = []) {
  const byId = new Map();
  [...detailedServices, ...services].forEach((item, index) => {
    const id = item.id || String(item.name || `service-${index}`).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    const merged = { ...(byId.get(id) || {}), ...item };
    byId.set(id, {
      ...merged,
      id,
      shortDescription: merged.shortDescription || merged.description || "",
      description: merged.description || merged.intro || "",
      intro: merged.intro || merged.description || "",
      areas: Array.isArray(merged.areas) ? merged.areas : (Array.isArray(merged.features) ? merged.features : []),
      tests: Array.isArray(merged.tests) ? merged.tests : [],
      benefits: Array.isArray(merged.benefits) ? merged.benefits : [],
      features: Array.isArray(merged.features) ? merged.features : []
    });
  });
  return [...byId.values()];
}


function uniqueNames(values) {
  const seen = new Set();
  return values.map((value) => String(value || "").trim()).filter((value) => {
    const key = value.toLocaleLowerCase();
    if (!key || seen.has(key)) return false;
    seen.add(key); return true;
  });
}
function prepareCatalogs(data) {
  const packages = data.healthPackages || [];
  const services = data.services || [];
  const details = data.detailedServices || [];
  return { ...data,
    healthTestCatalog: uniqueNames([...(data.healthTestCatalog || []), ...packages.flatMap((item) => item.tests || []), ...services.flatMap((item) => item.tests || []), ...details.flatMap((item) => item.tests || [])]),
    healthServiceCatalog: uniqueNames([...(data.healthServiceCatalog || []), ...packages.flatMap((item) => item.includedServices || [])])
  };
}

function normalizeSlideshowImages(items = []) {
  return [...items]
    .sort((a, b) => (Number(a.order) || 0) - (Number(b.order) || 0))
    .map((item, index) => ({ ...item, order: index + 1 }));
}

function normalizeContact(contact = {}) {
  const legacy = Array.isArray(contact.openingHours) ? contact.openingHours : [];
  const weekdays = legacy.find((item) => item.day === "Monday") || legacy.find((item) => item.day !== "Sunday") || {};
  const sunday = legacy.find((item) => item.day === "Sunday") || {};
  return {
    ...emptyContent.contact,
    ...contact,
    weeklyHours: contact.weeklyHours || { open: weekdays.open || "", close: weekdays.close || "", closed: Boolean(weekdays.closed) },
    sundayHours: contact.sundayHours || { open: sunday.open || "", close: sunday.close || "", closed: Boolean(sunday.closed) },
  };
}

function newItem(key, existingItems = []) {
  if (key === "healthPackages") return { name: "", price: "", description: "", benefits: "", suitable: "", tests: [], duration: "", includedServices: [], imageAlt: "", image: "", featured: false, order: existingItems.length + 1, visible: true };
  if (key === "services") return { id: "", name: "", headline: "", description: "", intro: "", detail: "", areas: [], tests: [], benefits: [], features: [], alt: "", image: "", order: existingItems.length + 1, visible: true };
  if (key === "reviews") return { name: "", rating: 5, date: "", text: "", approved: false };
  if (key === "aboutGallery") return { title: "", image: "", publicId: "" };
  if (key === "slideshowImages") return { title: "", alt: "", image: "", publicId: "", order: Math.max(0, ...existingItems.map((item) => Number(item.order) || 0)) + 1, visible: true };
  if (key === "whyChooseFeatures") return { icon: "flask", title: "", description: "" };
  if (key === "detailedServices") return { id: "", name: "", headline: "", alt: "", image: "", intro: "", detail: "", areas: [], tests: [], benefits: [] };
  return { value: "", suffix: "", label: "", description: "", order: 1, visible: true };
}


function CatalogEditor({ title, items, onAdd, onRename, onRemove }) {
  const [draft, setDraft] = useState("");
  const [query, setQuery] = useState("");
  const filtered = items.filter((name) => name.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase())).sort((a, b) => a.localeCompare(b));
  return <div className="site-catalog-panel">
    <div className="site-catalog-heading"><h4>{title}</h4><span>{items.length} total</span></div>
    <div className="site-catalog-add"><input aria-label={"New " + title.toLowerCase().replace(" catalogue", "") + " name"} value={draft} onChange={(e) => setDraft(e.target.value)} placeholder={"Add a " + title.toLowerCase().replace(" catalogue", "") + " name"} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); onAdd(draft); setDraft(""); } }} /><button type="button" className="crm-action" onClick={() => { onAdd(draft); setDraft(""); }}>Add</button></div>
    <input className="site-catalog-search" type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={"Search " + title.toLowerCase() + "…"} aria-label={"Search " + title} />
    <div className="site-catalog-list">{filtered.map((name) => <div className="site-catalog-entry" key={name}><input aria-label={"Rename " + name} defaultValue={name} onBlur={(e) => { const next = e.target.value.trim(); if (next && next !== name) onRename(name, next); else e.target.value = name; }} /><button type="button" className="crm-action danger" onClick={() => onRemove(name)}>Remove</button></div>)}</div>
    {!filtered.length && <p className="site-content-empty">{items.length ? "No catalogue entries match this search." : "No entries yet."}</p>}
    <small className="site-catalog-count">Showing {filtered.length} of {items.length}</small>
  </div>;
}
function CatalogAssignment({ title, catalog, selected = [], onChange }) {
  const [query, setQuery] = useState("");
  const matches = catalog.filter((name) => name.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase()));
  const ordered = [...matches.filter((name) => selected.includes(name)), ...matches.filter((name) => !selected.includes(name))];
  const updateVisible = (checked) => onChange(checked ? [...new Set([...selected, ...matches])] : selected.filter((name) => !matches.includes(name)));
  return <div className="site-catalog-assignment-group">
    <div className="site-assignment-heading"><strong>{title}</strong><span>{selected.length} selected / {catalog.length}</span></div>
    <input className="site-catalog-search" type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={"Search " + title.toLowerCase() + "…"} aria-label={"Search " + title} />
    <div className="site-assignment-actions"><button type="button" onClick={() => updateVisible(true)} disabled={!matches.length}>Select shown ({matches.length})</button><button type="button" onClick={() => updateVisible(false)} disabled={!matches.some((name) => selected.includes(name))}>Clear shown</button></div>
    <div className="site-catalog-checks">{ordered.map((name) => <label key={name} className={selected.includes(name) ? "is-selected" : ""}><input type="checkbox" checked={selected.includes(name)} onChange={(e) => onChange(e.target.checked ? [...selected, name] : selected.filter((entry) => entry !== name))} /> <span>{name}</span></label>)}</div>
    {!matches.length && <p className="site-content-empty">No entries match this search.</p>}
  </div>;
}

export default function WebsiteContentManager() {
  const [content, setContent] = useState(emptyContent);
  const [active, setActive] = useState("healthPackages");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState("");
  const [migratingImages, setMigratingImages] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [collapsedItems, setCollapsedItems] = useState({});
  const section = useMemo(() => active === "comparisonTable"
    ? { key: active, label: "Comparison Table", description: "Manage the public health package comparison table. Tests, services, package columns and prices are generated from the catalogue and package records." }
    : active === "catalogues"
      ? { key: active, label: "Tests & Services", description: "Manage shared test and service catalogues. Changes update package and diagnostic service assignments." }
      : sections.find((item) => item.key === active), [active]);
  const navigationSections = [
    sections.find((item) => item.key === "healthPackages"),
    { key: "catalogues", label: "Tests & Services", description: "Manage shared test and service catalogues." },
    { key: "comparisonTable", label: "Comparison Table", description: "Manage the public package comparison table." },
    ...sections.filter((item) => item.key !== "healthPackages")
  ];

  useEffect(() => {
    let alive = true;
    fetch("/api/admin/site-content", { cache: "no-store" })
      .then(async (response) => {
        const result = await response.json();
        if (!response.ok || !result.success) throw new Error(result.message || "Could not load content.");
        if (alive) setContent(prepareCatalogs({ ...emptyContent, ...result.content, slideshowImages: normalizeSlideshowImages(result.content.slideshowImages || []), whyChooseFeatures: result.content.whyChooseFeatures || [], detailedServices: result.content.detailedServices || [], services: mergeServiceContent(result.content.services || [], result.content.detailedServices || []).map(({ featured, ...service }) => service), reviews: (result.content.reviews || []).map(({ featured, ...review }) => review), contact: normalizeContact(result.content.contact) }));
      })
      .catch((e) => { if (alive) setError(e.message); })
      .finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, []);

  async function migrateCloudinaryImages() {
    setMigratingImages(true); setError(""); setNotice("");
    let migrated = 0;
    try {
      let remaining = 1;
      let batches = 0;
      while (remaining > 0 && batches < 100) {
        const response = await fetch("/api/admin/r2/migrate", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ limit: 8 }) });
        const result = await response.json();
        if (!response.ok || !result.success) throw new Error(result.message || "Image migration failed.");
        migrated += Number(result.migrated || 0);
        remaining = Number(result.remaining || 0);
        batches += 1;
        setNotice(`Migrating images to R2… ${migrated} copied, ${remaining} remaining.`);
        if (!result.migrated && remaining > 0) throw new Error("Migration made no progress. Check the Worker logs before retrying.");
      }
      if (remaining > 0) throw new Error("Migration paused after 100 batches. Run it again to continue.");
      const refreshResponse = await fetch("/api/admin/site-content", { cache: "no-store" });
      const refreshed = await refreshResponse.json();
      if (!refreshResponse.ok || !refreshed.success) throw new Error("Images were migrated, but the admin editor could not refresh. Reload this page before making further edits.");
      setContent(prepareCatalogs({ ...emptyContent, ...refreshed.content, slideshowImages: normalizeSlideshowImages(refreshed.content.slideshowImages || []), whyChooseFeatures: refreshed.content.whyChooseFeatures || [], detailedServices: refreshed.content.detailedServices || [], services: mergeServiceContent(refreshed.content.services || [], refreshed.content.detailedServices || []).map(({ featured, ...service }) => service), reviews: (refreshed.content.reviews || []).map(({ featured, ...review }) => review), contact: normalizeContact(refreshed.content.contact) }));
      setNotice(migrated ? `Migration complete. ${migrated} Cloudinary image(s) copied to R2. Original Cloudinary files were left untouched.` : "No Cloudinary images were found. Your image library is already migrated.");
    } catch (e) { setError(e.message); }
    finally { setMigratingImages(false); }
  }

  async function uploadContentImage(index, file, collection, folder) {
    if (!file) return;
    setError(""); setNotice(""); setUploadingImage(`${collection}-${index}`);
    const form = new FormData();
    form.append("file", file);
    form.append("folder", folder);
    form.append("collection", collection);
    form.append("index", String(index));
    form.append("itemId", content[collection]?.[index]?.id || "");
    try {
      const response = await fetch("/api/admin/r2/upload", { method: "POST", body: form });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.message || "Image upload failed.");
      setContent((current) => ({ ...current, [collection]: current[collection].map((item, i) => i === index ? { ...item, image: result.image.url, originalImage: result.image.originalUrl, storageKey: result.image.storageKey, publicId: result.image.storageKey } : item) }));
      setNotice(`Image uploaded to Cloudflare R2 for ${collection === "slideshowImages" ? "the homepage slideshow" : collection === "services" ? "the services section" : collection === "healthPackages" ? "health packages" : "the website content"}. You can still use Save & publish for any other edits.`);
    } catch (e) { setError(e.message); }
    finally { setUploadingImage(""); }
  }

  function toggleItemCollapsed(index) {
    const key = `${active}-${index}`;
    setCollapsedItems((current) => ({ ...current, [key]: !(current[key] ?? true) }));
  }
  function updateItem(index, field, value) {
    setContent((current) => ({ ...current, [active]: current[active].map((item, i) => i === index ? { ...item, [field]: value } : item) }));
  }
  function addItem() {
    setContent((current) => ({ ...current, [active]: [...current[active], newItem(active, current[active])] }));
  }
  function removeItem(index) {
    setContent((current) => ({ ...current, [active]: current[active].filter((_, i) => i !== index) }));
  }

  function addCatalogEntry(kind, value) {
    const field = kind === "test" ? "healthTestCatalog" : "healthServiceCatalog";
    const name = String(value || "").trim();
    if (!name) return;
    if ((content[field] || []).some((entry) => entry.toLocaleLowerCase() === name.toLocaleLowerCase())) { setError('"' + name + '" already exists in the catalogue.'); return; }
    setContent((state) => ({ ...state, [field]: [...(state[field] || []), name] }));
  }
  function renameCatalogEntry(kind, oldName, nextValue) {
    const nextName = String(nextValue || "").trim();
    const field = kind === "test" ? "healthTestCatalog" : "healthServiceCatalog";
    if (!nextName) return;
    if ((content[field] || []).some((entry) => entry !== oldName && entry.toLocaleLowerCase() === nextName.toLocaleLowerCase())) { setError('"' + nextName + '" already exists in the catalogue.'); return; }
    const replaceIn = (items, property) => (items || []).map((item) => ({ ...item, [property]: (item[property] || []).map((entry) => entry === oldName ? nextName : entry) }));
    setContent((state) => kind === "test" ? ({ ...state, [field]: (state[field] || []).map((entry) => entry === oldName ? nextName : entry), healthPackages: replaceIn(state.healthPackages, "tests"), services: replaceIn(state.services, "tests"), detailedServices: replaceIn(state.detailedServices, "tests") }) : ({ ...state, [field]: (state[field] || []).map((entry) => entry === oldName ? nextName : entry), healthPackages: replaceIn(state.healthPackages, "includedServices") }));
  }
  function removeCatalogEntry(kind, name) {
    const field = kind === "test" ? "healthTestCatalog" : "healthServiceCatalog";
    setContent((state) => {
      const removeFrom = (items, property) => (items || []).map((item) => ({ ...item, [property]: (item[property] || []).filter((entry) => entry !== name) }));
      return kind === "test" ? ({ ...state, [field]: (state[field] || []).filter((entry) => entry !== name), healthPackages: removeFrom(state.healthPackages, "tests"), services: removeFrom(state.services, "tests"), detailedServices: removeFrom(state.detailedServices, "tests") }) : ({ ...state, [field]: (state[field] || []).filter((entry) => entry !== name), healthPackages: removeFrom(state.healthPackages, "includedServices") });
    });
  }
  function toggleAssignedEntry(sectionKey, index, property, name, checked) {
    const list = content[sectionKey]?.[index]?.[property] || [];
    updateItem(index, property, checked ? [...list, name] : list.filter((entry) => entry !== name));
  }

  function updatePackageTable(field, value) {
    setContent((current) => ({ ...current, healthPackageTable: { ...current.healthPackageTable, [field]: value } }));
  }
  function updatePackageTableRow(index, field, value) {
    setContent((current) => ({ ...current, healthPackageTable: { ...current.healthPackageTable, rows: current.healthPackageTable.rows.map((row, i) => i === index ? { ...row, [field]: value } : row) } }));
  }
  function updatePackageTableCell(index, packageName, value) {
    setContent((current) => ({ ...current, healthPackageTable: { ...current.healthPackageTable, rows: current.healthPackageTable.rows.map((row, i) => i === index ? { ...row, values: { ...(row.values || {}), [packageName]: value } } : row) } }));
  }
  function addPackageTableRow() {
    setContent((current) => ({ ...current, healthPackageTable: { ...current.healthPackageTable, rows: [...(current.healthPackageTable.rows || []), { label: "", values: {} }] } }));
  }
  function removePackageTableRow(index) {
    setContent((current) => ({ ...current, healthPackageTable: { ...current.healthPackageTable, rows: current.healthPackageTable.rows.filter((_, i) => i !== index) } }));
  }
  function updateContact(field, value) {
    setContent((current) => ({ ...current, contact: { ...current.contact, [field]: value } }));
  }
  function updateHours(group, field, value) {
    updateContact(group, { ...(content.contact[group] || {}), [field]: value });
  }

  async function saveAll() {
    setSaving(true); setError(""); setNotice("");
    try {
      const normalizeList = (value) => Array.isArray(value) ? value : String(value || "").split("\n").map((entry) => entry.trim()).filter(Boolean);
      const serviceContent = (content.services || []).map((service) => ({
        ...(({ sampleType, ...rest }) => rest)(service),
        areas: normalizeList(service.areas), tests: normalizeList(service.tests),
        benefits: normalizeList(service.benefits), features: normalizeList(service.features)
      })).map(({ featured, ...service }) => service);
      const packageContent = (content.healthPackages || []).map((item) => ({
        ...(({ sampleType, ...rest }) => rest)(item), tests: normalizeList(item.tests), includedServices: normalizeList(item.includedServices)
      }));
      const response = await fetch("/api/admin/site-content", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ content: { ...content, healthPackages: packageContent, services: serviceContent, detailedServices: serviceContent, reviews: (content.reviews || []).map(({ featured, ...review }) => review) } }) });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.message || "Save failed.");
      setContent(prepareCatalogs({ ...emptyContent, ...result.content, slideshowImages: normalizeSlideshowImages(result.content.slideshowImages || []), whyChooseFeatures: result.content.whyChooseFeatures || [], detailedServices: result.content.detailedServices || [], services: mergeServiceContent(result.content.services || [], result.content.detailedServices || []).map(({ featured, ...service }) => service), contact: normalizeContact(result.content.contact) }));
      setNotice("Website content saved. Published sections are now available on the public website.");
    } catch (e) { setError(e.message); }
    finally { setSaving(false); }
  }

  const itemCount = (key) => {
    if (key === "contact") return "Contact information & opening hours";
    const count = Array.isArray(content[key]) ? content[key].length : 0;
    const labels = { healthPackages: "package", services: "service", reviews: "review", trustStats: "metric", aboutGallery: "image", slideshowImages: "slide" };
    const label = labels[key] || "item";
    return `${count} ${label}${count === 1 ? "" : "s"}`;
  };

  return <div className="crm-workspace">
    <div className="crm-heading">
      <div><span className="cms-kicker">PUBLIC WEBSITE MANAGEMENT</span><h1>Website content</h1><p>Manage the information displayed across BioQuest’s public website.</p></div>
      <div className="crm-heading-actions"><button className="cms-button secondary" type="button" onClick={migrateCloudinaryImages} disabled={migratingImages || loading || saving}>{migratingImages ? "Migrating images…" : "Migrate Cloudinary images"}</button><a className="cms-button secondary" href="/" target="_blank" rel="noreferrer">↗ View website</a><button className="cms-button primary" onClick={saveAll} disabled={loading || saving || migratingImages}>{saving ? "Saving…" : "Save & publish"}</button></div>
    </div>
    {error && <div className="crm-alert error" role="alert">{error}</div>}
    {notice && <div className="crm-alert success" role="status">{notice}</div>}
    <div className="site-content-layout">
      <nav className="site-content-nav" aria-label="Website content sections">
        {navigationSections.map((item) => <button key={item.key} className={active === item.key ? "active" : ""} onClick={() => setActive(item.key)}><strong>{item.label}</strong><small>{item.key === "comparisonTable" ? "Table settings & custom rows" : itemCount(item.key)}</small></button>)}
      </nav>
      <section className="cms-panel site-content-editor">
        <div className="cms-panel-heading"><div><h2>{section.label}</h2><p>{section.description}</p></div></div>
        {loading ? <div className="bq-loading-grid" role="status" aria-label="Loading website content">{[0,1,2].map((item) => <div className="bq-loading-card" key={item}><div className="bq-skeleton bq-loading-line medium"/><div className="bq-skeleton bq-loading-line long"/><div className="bq-skeleton bq-loading-line long"/><div className="bq-skeleton bq-loading-line short"/></div>)}</div> : active === "comparisonTable" ? <>
  <section className="site-package-table-editor site-dedicated-page">
    <div className="cms-panel-heading"><div><h3>Table presentation</h3><p>Configure the comparison table shown on the public Health Packages page.</p></div></div>
    <div className="site-content-fields">
      <label className="crm-detail-field"><span>Table title</span><input value={content.healthPackageTable?.title || ""} onChange={(e) => updatePackageTable("title", e.target.value)} /></label>
      <label className="crm-detail-field site-content-full"><span>Table description</span><textarea rows={2} value={content.healthPackageTable?.description || ""} onChange={(e) => updatePackageTable("description", e.target.value)} /></label>
    </div>
    <div className="site-content-fields">
      <label className="crm-detail-field"><span>Included tests</span><span className="site-content-check"><input type="checkbox" checked={content.healthPackageTable?.showIncludedTests !== false} onChange={(e) => updatePackageTable("showIncludedTests", e.target.checked)} /> Generate rows from package test lists</span></label>
      <label className="crm-detail-field"><span>Package services</span><span className="site-content-check"><input type="checkbox" checked={content.healthPackageTable?.showPackageServices !== false} onChange={(e) => updatePackageTable("showPackageServices", e.target.checked)} /> Generate rows from package services</span></label>
      <label className="crm-detail-field"><span>Services heading</span><input value={content.healthPackageTable?.serviceLabel || "Package services"} onChange={(e) => updatePackageTable("serviceLabel", e.target.value)} /></label>
      <label className="crm-detail-field"><span>Price row</span><span className="site-content-check"><input type="checkbox" checked={content.healthPackageTable?.showPackagePrice !== false} onChange={(e) => updatePackageTable("showPackagePrice", e.target.checked)} /> Show package prices</span></label>
      <label className="crm-detail-field"><span>Booking row</span><span className="site-content-check"><input type="checkbox" checked={content.healthPackageTable?.showNextStep !== false} onChange={(e) => updatePackageTable("showNextStep", e.target.checked)} /> Show booking buttons</span></label>
      <label className="crm-detail-field"><span>Booking row heading</span><input value={content.healthPackageTable?.nextStepLabel || "Next step"} onChange={(e) => updatePackageTable("nextStepLabel", e.target.value)} /></label>
      <label className="crm-detail-field"><span>Booking button text</span><input value={content.healthPackageTable?.bookButtonText || "Book"} onChange={(e) => updatePackageTable("bookButtonText", e.target.value)} /></label>
    </div>
  </section>
  <section className="site-package-table-editor site-dedicated-page">
    <div className="cms-panel-heading"><div><h3>Custom comparison rows</h3><p>Add optional rows for details not generated from tests or services.</p></div><button type="button" className="cms-button secondary" onClick={addPackageTableRow}>＋ Add row</button></div>
    <div className="site-package-table-rows">
      {(content.healthPackageTable?.rows || []).map((row, rowIndex) => <article className="site-content-item" key={"comparison-" + rowIndex}>
        <div className="site-content-item-head"><strong>Custom row {rowIndex + 1}</strong><button type="button" className="crm-action danger" onClick={() => removePackageTableRow(rowIndex)}>Remove</button></div>
        <label className="crm-detail-field"><span>Row label</span><input value={row.label || ""} onChange={(e) => updatePackageTableRow(rowIndex, "label", e.target.value)} placeholder="e.g. Home sample collection" /></label>
        <div className="site-content-fields">{(content.healthPackages || []).filter((pkg) => pkg.visible !== false).map((pkg) => <label className="crm-detail-field" key={"row-" + rowIndex + "-" + pkg.name}><span>{pkg.name || "Unnamed package"}</span><input value={row.values?.[pkg.name] || ""} onChange={(e) => updatePackageTableCell(rowIndex, pkg.name, e.target.value)} placeholder="e.g. Available / Included / —" /></label>)}</div>
      </article>)}
      {!content.healthPackageTable?.rows?.length && <p className="site-content-empty">No custom rows. Test and service rows are generated automatically.</p>}
    </div>
  </section>
 </> : active === "catalogues" ? <>
          <section className="site-package-table-editor site-dedicated-page">
            <div className="cms-panel-heading"><div><h3>Shared test & service catalogues</h3><p>Manage names once. Renaming or removing an entry updates every package and diagnostic-service assignment.</p></div></div>
            <div className="site-catalog-manager">
              <CatalogEditor title="Test catalogue" items={content.healthTestCatalog || []} onAdd={(value) => addCatalogEntry("test", value)} onRename={(oldName, value) => renameCatalogEntry("test", oldName, value)} onRemove={(name) => removeCatalogEntry("test", name)} />
              <CatalogEditor title="Service catalogue" items={content.healthServiceCatalog || []} onAdd={(value) => addCatalogEntry("service", value)} onRename={(oldName, value) => renameCatalogEntry("service", oldName, value)} onRemove={(name) => removeCatalogEntry("service", name)} />
            </div>
          </section>
        </> : active === "contact" ? <>
          <div className="site-content-fields">
            <label className="crm-detail-field"><span>Phone</span><input value={content.contact.phone || ""} onChange={(e) => updateContact("phone", e.target.value)} placeholder="+91…" /></label>
            <label className="crm-detail-field"><span>WhatsApp number</span><input value={content.contact.whatsapp || ""} onChange={(e) => updateContact("whatsapp", e.target.value)} placeholder="+91…" /></label>
            <label className="crm-detail-field"><span>Email</span><input type="email" value={content.contact.email || ""} onChange={(e) => updateContact("email", e.target.value)} /></label>
            <label className="crm-detail-field site-content-full"><span>Full address</span><textarea rows={2} value={content.contact.address || ""} onChange={(e) => updateContact("address", e.target.value)} /></label>
            <label className="crm-detail-field site-content-full"><span>Google Maps URL (exact location)</span><input value={content.contact.mapUrl || ""} onChange={(e) => updateContact("mapUrl", e.target.value)} placeholder="Paste the Google Maps Share or Embed link" /><small>For the most accurate map, open the exact pin in Google Maps, choose Share, and paste that link here. Use an Embed a map link if available.</small></label>
            <label className="crm-detail-field site-content-full"><span>Opening-hours note</span><input value={content.contact.hoursNote || ""} onChange={(e) => updateContact("hoursNote", e.target.value)} placeholder="Optional note shown with opening hours" /></label>
          </div>
          <div className="site-hours-editor">
            <div className="cms-panel-heading"><div><h3>Weekly opening hours</h3><p>Set one shared schedule for Monday to Saturday, then configure Sunday separately.</p></div></div>
            {[
              ["weeklyHours", "Monday – Saturday"],
              ["sundayHours", "Sunday"],
            ].map(([group, label]) => {
              const hours = content.contact[group] || {};
              return <div className="site-hours-row" key={group}>
                <strong>{label}</strong>
                <input aria-label={`${label} opening time`} type="time" value={hours.open || ""} disabled={Boolean(hours.closed)} onChange={(e) => updateHours(group, "open", e.target.value)} />
                <input aria-label={`${label} closing time`} type="time" value={hours.close || ""} disabled={Boolean(hours.closed)} onChange={(e) => updateHours(group, "close", e.target.value)} />
                <label><input type="checkbox" checked={Boolean(hours.closed)} onChange={(e) => updateHours(group, "closed", e.target.checked)} /> Closed</label>
              </div>;
            })}
          </div>
        </> : <>
          <div className="site-content-items">
            {(content[active] || []).map((item, index) => <article className="site-content-item" key={item._id || `${active}-${index}`}>
              <div className="site-content-item-head">
                <strong>{item.name || item.label || item.title || `${section.label.slice(0, -1)} ${index + 1}`}</strong>
                <div className="site-content-item-controls">
                  {(active === "healthPackages" || active === "services") && <button type="button" className="crm-action site-content-collapse" aria-expanded={!(collapsedItems[`${active}-${index}`] ?? true)} onClick={() => toggleItemCollapsed(index)}>{(collapsedItems[`${active}-${index}`] ?? true) ? "Expand" : "Collapse"} <span aria-hidden="true">{(collapsedItems[`${active}-${index}`] ?? true) ? "＋" : "−"}</span></button>}
                  <button type="button" className="crm-action danger" onClick={() => removeItem(index)}>Remove</button>
                </div>
              </div>
              {!((active === "healthPackages" || active === "services") && (collapsedItems[`${active}-${index}`] ?? true)) && <>
              <div className="site-content-fields">
                {itemFields[active].filter(([field]) => !((active === "healthPackages" && ["tests", "includedServices"].includes(field)) || (active === "services" && field === "tests"))).map(([field, label, type, required]) => <label className={type === "textarea" || type === "list" ? "crm-detail-field site-content-full" : "crm-detail-field"} key={field}>
                  {type === "checkbox" ? <span className="site-content-check"><input type="checkbox" checked={Boolean(item[field])} onChange={(e) => updateItem(index, field, e.target.checked)} /> {label}</span> : <>
                    <span>{label}{required ? " *" : ""}</span>
                    {type === "textarea" ? <textarea rows={3} required={Boolean(required)} value={item[field] || ""} onChange={(e) => updateItem(index, field, e.target.value)} /> :
                    type === "list" ? <textarea rows={4} value={Array.isArray(item[field]) ? item[field].join("\n") : (item[field] || "")} onChange={(e) => updateItem(index, field, e.target.value)} placeholder="Enter one item per line" /> :
                    <input type={type} required={Boolean(required)} min={type === "number" && field === "rating" ? 1 : undefined} max={field === "rating" ? 5 : undefined} value={item[field] ?? ""} onChange={(e) => updateItem(index, field, type === "number" ? Number(e.target.value) : e.target.value)} />}
                  </>}
                </label>)}
              </div>
              {(active === "healthPackages" || active === "services") && <div className="site-content-fields site-catalog-assignment">
                {active === "healthPackages" ? <>
                  <div className="crm-detail-field site-content-full"><small>Choose tests and services from the shared catalogues. Search long lists or select/clear all matching results.</small><CatalogAssignment title="Included tests" catalog={content.healthTestCatalog || []} selected={item.tests || []} onChange={(value) => updateItem(index, "tests", value)} /></div>
                  <div className="crm-detail-field site-content-full"><CatalogAssignment title="Included services" catalog={content.healthServiceCatalog || []} selected={item.includedServices || []} onChange={(value) => updateItem(index, "includedServices", value)} /></div>
                </> : <div className="crm-detail-field site-content-full"><CatalogAssignment title="Tests available under this diagnostic service" catalog={content.healthTestCatalog || []} selected={item.tests || []} onChange={(value) => updateItem(index, "tests", value)} /></div>}
              </div>}
              {(active === "aboutGallery" || active === "slideshowImages" || active === "services" || active === "healthPackages") && <div className="site-content-fields">
                <label className="crm-detail-field site-content-full"><span>Upload image (JPG, PNG, WEBP or AVIF · max 8 MB)</span><input type="file" accept="image/jpeg,image/png,image/webp,image/avif" disabled={uploadingImage === `${active}-${index}`} onChange={(e) => uploadContentImage(index, e.target.files?.[0], active, active === "slideshowImages" ? "homepage-slideshow" : active === "services" ? "services" : active === "healthPackages" ? "health-packages" : "about-lab")} />{uploadingImage === `${active}-${index}` && <small className="bq-loading-status" role="status"><span className="bq-loading-spinner" aria-hidden="true"/>Uploading image…</small> }</label>
                {item.image ? <div className="crm-detail-field site-content-full"><span>Image preview</span><img src={item.image} alt={item.alt || item.title || "Image preview"} style={{ width: "100%", maxWidth: 440, maxHeight: 240, objectFit: "cover", borderRadius: 12 }} /><small className="crm-muted">Cloudflare R2 · {item.storageKey || item.publicId || "Existing image"}</small></div> : <p className="site-content-empty">No image uploaded yet.</p>}
              </div>}
              </>}
            </article>)}
          </div>
          <button type="button" className="cms-button secondary site-content-add" onClick={addItem}>＋ {section.addLabel}</button>
          {!content[active]?.length && <p className="site-content-empty">No items yet. Add your first {section.label.toLowerCase().replace(/s$/, "")}.</p>}
        </>}
        <div className="site-content-actions"><button className="cms-button primary" onClick={saveAll} disabled={saving || loading || migratingImages}>{saving ? "Saving…" : "Save & publish changes"}</button></div>
      </section>
    </div>
  </div>;
}
