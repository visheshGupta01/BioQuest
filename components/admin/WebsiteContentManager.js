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

export default function WebsiteContentManager() {
  const [content, setContent] = useState(emptyContent);
  const [active, setActive] = useState("healthPackages");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [collapsedItems, setCollapsedItems] = useState({});
  const section = useMemo(() => sections.find((item) => item.key === active), [active]);

  useEffect(() => {
    let alive = true;
    fetch("/api/admin/site-content", { cache: "no-store" })
      .then(async (response) => {
        const result = await response.json();
        if (!response.ok || !result.success) throw new Error(result.message || "Could not load content.");
        if (alive) setContent({ ...emptyContent, ...result.content, slideshowImages: normalizeSlideshowImages(result.content.slideshowImages || []), whyChooseFeatures: result.content.whyChooseFeatures || [], detailedServices: result.content.detailedServices || [], services: mergeServiceContent(result.content.services || [], result.content.detailedServices || []).map(({ featured, ...service }) => service), reviews: (result.content.reviews || []).map(({ featured, ...review }) => review), contact: normalizeContact(result.content.contact) });
      })
      .catch((e) => { if (alive) setError(e.message); })
      .finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, []);

  async function uploadContentImage(index, file, collection, folder) {
    if (!file) return;
    setError(""); setNotice(""); setUploadingImage(`${collection}-${index}`);
    const form = new FormData();
    form.append("file", file);
    form.append("folder", folder);
    form.append("collection", collection);
    form.append("index", String(index));
    if (collection === "services") form.append("itemId", content.services[index]?.id || "");
    try {
      const response = await fetch("/api/admin/cloudinary/upload", { method: "POST", body: form });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.message || "Image upload failed.");
      setContent((current) => ({ ...current, [collection]: current[collection].map((item, i) => i === index ? { ...item, image: result.image.secureUrl, publicId: result.image.publicId } : item) }));
      setNotice(`Image uploaded and saved to MongoDB for ${collection === "slideshowImages" ? "the homepage slideshow" : collection === "services" ? "the services section" : collection === "healthPackages" ? "health packages" : "the website content"}. You can still use Save & publish for any other edits.`);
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
      setContent({ ...emptyContent, ...result.content, slideshowImages: normalizeSlideshowImages(result.content.slideshowImages || []), whyChooseFeatures: result.content.whyChooseFeatures || [], detailedServices: result.content.detailedServices || [], services: mergeServiceContent(result.content.services || [], result.content.detailedServices || []).map(({ featured, ...service }) => service), contact: normalizeContact(result.content.contact) });
      setNotice("Website content saved. Published sections will load from MongoDB on the public website.");
    } catch (e) { setError(e.message); }
    finally { setSaving(false); }
  }

  const itemCount = (key) => key === "contact" ? "Contact information and opening hours" : `${content[key]?.length || 0} item(s)`;

  return <div className="crm-workspace">
    <div className="crm-heading">
      <div><span className="cms-kicker">PUBLIC WEBSITE MANAGEMENT</span><h1>Website content</h1><p>Manage the information displayed across BioQuest’s public website.</p></div>
      <div className="crm-heading-actions"><a className="cms-button secondary" href="/" target="_blank" rel="noreferrer">↗ View website</a><button className="cms-button primary" onClick={saveAll} disabled={loading || saving}>{saving ? "Saving…" : "Save & publish"}</button></div>
    </div>
    {error && <div className="crm-alert error" role="alert">{error}</div>}
    {notice && <div className="crm-alert success" role="status">{notice}</div>}
    <div className="site-content-layout">
      <nav className="site-content-nav" aria-label="Website content sections">
        {sections.map((item) => <button key={item.key} className={active === item.key ? "active" : ""} onClick={() => setActive(item.key)}><strong>{item.label}</strong><small>{itemCount(item.key)}</small></button>)}
      </nav>
      <section className="cms-panel site-content-editor">
        <div className="cms-panel-heading"><div><h2>{section.label}</h2><p>{section.description}</p></div></div>
        {loading ? <div className="bq-loading-grid" role="status" aria-label="Loading website content">{[0,1,2].map((item) => <div className="bq-loading-card" key={item}><div className="bq-skeleton bq-loading-line medium"/><div className="bq-skeleton bq-loading-line long"/><div className="bq-skeleton bq-loading-line long"/><div className="bq-skeleton bq-loading-line short"/></div>)}</div> : active === "contact" ? <>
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
                {itemFields[active].map(([field, label, type, required]) => <label className={type === "textarea" || type === "list" ? "crm-detail-field site-content-full" : "crm-detail-field"} key={field}>
                  {type === "checkbox" ? <span className="site-content-check"><input type="checkbox" checked={Boolean(item[field])} onChange={(e) => updateItem(index, field, e.target.checked)} /> {label}</span> : <>
                    <span>{label}{required ? " *" : ""}</span>
                    {type === "textarea" ? <textarea rows={3} required={Boolean(required)} value={item[field] || ""} onChange={(e) => updateItem(index, field, e.target.value)} /> :
                    type === "list" ? <textarea rows={4} value={Array.isArray(item[field]) ? item[field].join("\n") : (item[field] || "")} onChange={(e) => updateItem(index, field, e.target.value)} placeholder="Enter one item per line" /> :
                    <input type={type} required={Boolean(required)} min={type === "number" && field === "rating" ? 1 : undefined} max={field === "rating" ? 5 : undefined} value={item[field] ?? ""} onChange={(e) => updateItem(index, field, type === "number" ? Number(e.target.value) : e.target.value)} />}
                  </>}
                </label>)}
              </div>
              {(active === "aboutGallery" || active === "slideshowImages" || active === "services" || active === "healthPackages") && <div className="site-content-fields">
                <label className="crm-detail-field site-content-full"><span>Upload image (JPG, PNG, WEBP or AVIF · max 8 MB)</span><input type="file" accept="image/jpeg,image/png,image/webp,image/avif" disabled={uploadingImage === `${active}-${index}`} onChange={(e) => uploadContentImage(index, e.target.files?.[0], active, active === "slideshowImages" ? "homepage-slideshow" : active === "services" ? "services" : active === "healthPackages" ? "health-packages" : "about-lab")} />{uploadingImage === `${active}-${index}` && <small className="bq-loading-status" role="status"><span className="bq-loading-spinner" aria-hidden="true"/>Uploading image…</small> }</label>
                {item.image ? <div className="crm-detail-field site-content-full"><span>Image preview</span><img src={item.image} alt={item.alt || item.title || "Image preview"} style={{ width: "100%", maxWidth: 440, maxHeight: 240, objectFit: "cover", borderRadius: 12 }} /><small className="crm-muted">Cloudinary · {item.publicId}</small></div> : <p className="site-content-empty">No image uploaded yet.</p>}
              </div>}
              </>}
            </article>)}
          </div>
          {active === "healthPackages" && <section className="site-package-table-editor">
            <div className="cms-panel-heading"><div><h3>Comparison table management</h3><p>Control the comparison table shown below the health package cards. Package test lists and prices above also feed into the table.</p></div></div>
            <div className="site-content-fields">
              <label className="crm-detail-field"><span>Table title</span><input value={content.healthPackageTable?.title || ""} onChange={(e) => updatePackageTable("title", e.target.value)} /></label>
              <label className="crm-detail-field site-content-full"><span>Table description</span><textarea rows={2} value={content.healthPackageTable?.description || ""} onChange={(e) => updatePackageTable("description", e.target.value)} /></label>
            </div>
            <div className="site-content-fields">
              <label className="crm-detail-field"><span>Included tests row</span><span className="site-content-check"><input type="checkbox" checked={content.healthPackageTable?.showIncludedTests !== false} onChange={(e) => updatePackageTable("showIncludedTests", e.target.checked)} /> Show automatically from package test lists</span></label>
              <label className="crm-detail-field"><span>Package services row</span><span className="site-content-check"><input type="checkbox" checked={content.healthPackageTable?.showPackageServices !== false} onChange={(e) => updatePackageTable("showPackageServices", e.target.checked)} /> Show this row</span></label>
              <label className="crm-detail-field"><span>Package services row label</span><input value={content.healthPackageTable?.serviceLabel || "Package services"} onChange={(e) => updatePackageTable("serviceLabel", e.target.value)} /></label>
              <label className="crm-detail-field"><span>Price row</span><span className="site-content-check"><input type="checkbox" checked={content.healthPackageTable?.showPackagePrice !== false} onChange={(e) => updatePackageTable("showPackagePrice", e.target.checked)} /> Show package prices</span></label>
              <label className="crm-detail-field"><span>Next step row</span><span className="site-content-check"><input type="checkbox" checked={content.healthPackageTable?.showNextStep !== false} onChange={(e) => updatePackageTable("showNextStep", e.target.checked)} /> Show booking buttons</span></label>
              <label className="crm-detail-field"><span>Next step row label</span><input value={content.healthPackageTable?.nextStepLabel || "Next step"} onChange={(e) => updatePackageTable("nextStepLabel", e.target.value)} /></label>
              <label className="crm-detail-field"><span>Booking button text</span><input value={content.healthPackageTable?.bookButtonText || "Book"} onChange={(e) => updatePackageTable("bookButtonText", e.target.value)} /></label>
            </div>
            {content.healthPackageTable?.showPackageServices !== false && <div className="site-package-table-rows"><h4>Package services by package</h4><div className="site-content-fields">
              {(content.healthPackages || []).map((pkg) => <label className="crm-detail-field" key={"service-" + pkg.name}><span>{pkg.name || "Unnamed package"}</span><input value={content.healthPackageTable?.serviceValues?.[pkg.name] || "Confirm with BioQuest"} onChange={(e) => updatePackageTable("serviceValues", { ...(content.healthPackageTable?.serviceValues || {}), [pkg.name]: e.target.value })} placeholder="e.g. Home collection included" /></label>)}
            </div></div>}
            <div className="site-package-table-rows">
              {(content.healthPackageTable?.rows || []).map((row, rowIndex) => <article className="site-content-item" key={`comparison-${rowIndex}`}>
                <div className="site-content-item-head"><strong>Custom comparison row {rowIndex + 1}</strong><button type="button" className="crm-action danger" onClick={() => removePackageTableRow(rowIndex)}>Remove</button></div>
                <label className="crm-detail-field"><span>Row label</span><input value={row.label || ""} onChange={(e) => updatePackageTableRow(rowIndex, "label", e.target.value)} placeholder="e.g. Home sample collection" /></label>
                <div className="site-content-fields">
                  {(content.healthPackages || []).map((pkg) => <label className="crm-detail-field" key={`${rowIndex}-${pkg.name}`}><span>{pkg.name || "Unnamed package"}</span><input value={row.values?.[pkg.name] || ""} onChange={(e) => updatePackageTableCell(rowIndex, pkg.name, e.target.value)} placeholder="e.g. Available / Included / —" /></label>)}
                </div>
              </article>)}
            </div>
            <button type="button" className="cms-button secondary site-content-add" onClick={addPackageTableRow}>＋ Add comparison row</button>
          </section>}
          <button type="button" className="cms-button secondary site-content-add" onClick={addItem}>＋ {section.addLabel}</button>
          {!content[active]?.length && <p className="site-content-empty">No items yet. Add your first {section.label.toLowerCase().replace(/s$/, "")}.</p>}
        </>}
        <div className="site-content-actions"><button className="cms-button primary" onClick={saveAll} disabled={saving || loading}>{saving ? "Saving…" : "Save & publish changes"}</button></div>
      </section>
    </div>
  </div>;
}
