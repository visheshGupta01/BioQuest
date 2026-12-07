"use client";


import { useCallback, useEffect, useMemo, useState } from "react";

const statuses = {
  enquiry: ["new", "contacted", "follow_up", "converted", "closed"],
  booking: ["requested", "confirmed", "completed", "cancelled", "no_show"],
};
const emptyForm = { name: "", phone: "", email: "", source: "Website", subject: "", message: "", service: "", appointmentAt: "", priority: "normal", instructions: "" };

function pretty(value = "") {
  return value.replaceAll("_", " ").replace(/\b\w/g, (c) => c.toUpperCase());
}
function dateTime(value) {
  if (!value) return "—";
  return new Date(value).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" });
}
function Status({ value }) {
  return <span className={`crm-status ${value || "new"}`}>{pretty(value || "new")}</span>;
}
function Empty({ children }) { return <div className="crm-empty"><span>⌕</span><strong>{children}</strong><small>Records will appear here when you add them.</small></div>; }

export default function CrmWorkspace() {
  const [data, setData] = useState({ customers: [], enquiries: [], bookings: [], activities: [], metrics: {} });
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [tab, setTab] = useState("overview");
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [modal, setModal] = useState("");
  const [form, setForm] = useState(emptyForm);
  const [selected, setSelected] = useState(null);
  const [note, setNote] = useState("");

  const load = useCallback(async () => {
    setLoading(true); setError("");
    try {
      const response = await fetch("/api/admin/crm", { cache: "no-store" });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.message || "Could not load CRM.");
      setData(result);
    } catch (e) { setError(e.message || "CRM unavailable."); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { load(); }, [load]);

  const filtered = useMemo(() => {
    const source = tab === "enquiries" ? data.enquiries : tab === "bookings" ? data.bookings : data.customers;
    return source.filter((item) => {
      const person = item.customer || item;
      const haystack = [person?.name, person?.phone, person?.email, item.subject, item.service, item.message].join(" ").toLowerCase();
      return (!query || haystack.includes(query.toLowerCase())) && (statusFilter === "all" || item.status === statusFilter);
    });
  }, [data, tab, query, statusFilter]);

  function openCreate(type) {
    setForm({ ...emptyForm, source: type === "booking" ? "Admin" : "Website" });
    setModal(type);
  }
  async function submitCreate(event) {
    event.preventDefault(); setBusy(true); setError(""); setNotice("");
    try {
      const response = await fetch("/api/admin/crm", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...form, type: modal }) });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.message || "Could not save record.");
      setModal(""); setNotice(`${pretty(modal)} saved successfully.`); await load();
    } catch (e) { setError(e.message); }
    finally { setBusy(false); }
  }
  async function updateRecord(type, id, payload) {
    setBusy(true); setError(""); setNotice("");
    try {
      const response = await fetch("/api/admin/crm", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ type, id, ...payload }) });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.message || "Update failed.");
      setNotice("Record updated."); setSelected(null); setNote(""); await load();
    } catch (e) { setError(e.message); }
    finally { setBusy(false); }
  }

  return (
    <div className="crm-workspace">
      <div className="crm-heading">
        <div><span className="cms-kicker">CUSTOMER RELATIONSHIP MANAGEMENT</span><h1>CRM workspace</h1><p>Manage enquiries, appointments and customer follow-ups in one place.</p></div>
        <div className="crm-heading-actions"><button className="cms-button secondary" onClick={load} disabled={loading}>↻ Refresh</button><button className="cms-button primary" onClick={() => openCreate("enquiry")}>＋ New enquiry</button><button className="cms-button primary" onClick={() => openCreate("booking")}>＋ New booking</button></div>
      </div>
      <div className="crm-privacy-note"><strong>Patient privacy</strong><span>Store contact and appointment coordination details only. Do not add diagnoses, test results or medical reports to CRM notes.</span></div>
      {error && <div className="crm-alert error" role="alert">{error}</div>}
      {notice && <div className="crm-alert success" role="status">{notice}</div>}
      <div className="crm-metrics" aria-busy={loading}>
        <article><span>TOTAL CUSTOMERS</span><strong>{data.metrics.customers || 0}</strong><small>Unique contact records</small></article>
        <article><span>NEW ENQUIRIES</span><strong>{data.metrics.newEnquiries || 0}</strong><small>Need first response</small></article>
        <article><span>FOLLOW-UPS</span><strong>{data.metrics.followUps || 0}</strong><small>Require another contact</small></article>
        <article><span>OPEN BOOKINGS</span><strong>{data.metrics.upcomingBookings || 0}</strong><small>Requested or confirmed</small></article>
      </div>
      <div className="crm-tabs">
        {["overview", "enquiries", "bookings", "customers"].map((name) => <button key={name} className={tab === name ? "active" : ""} onClick={() => { setTab(name); setStatusFilter("all"); }}>{pretty(name)}</button>)}
      </div>

      {tab === "overview" ? (
        <div className="crm-overview-grid">
          <section className="cms-panel"><div className="cms-panel-heading"><div><h2>Recent enquiries</h2><p>Latest requests received by BioQuest.</p></div><button className="crm-link" onClick={() => setTab("enquiries")}>View all →</button></div>
            {loading ? <div className="bq-loading-status" role="status"><span className="bq-loading-spinner" aria-hidden="true"/>Loading enquiries…</div> : data.enquiries.length ? <div className="crm-record-list">{data.enquiries.slice(0, 6).map((item) => <button key={item._id} className="crm-record-row" onClick={() => { setTab("enquiries"); setSelected(item); }}><span className="crm-record-avatar">{(item.customer?.name || "?").charAt(0)}</span><span className="crm-record-main"><strong>{item.customer?.name || "Customer"}</strong><small>{item.subject} · {dateTime(item.createdAt)}</small></span><Status value={item.status}/></button>)}</div> : <Empty>No enquiries yet</Empty>}
          </section>
          <section className="cms-panel"><div className="cms-panel-heading"><div><h2>Upcoming bookings</h2><p>Requested and confirmed appointments.</p></div><button className="crm-link" onClick={() => setTab("bookings")}>View all →</button></div>
            {loading ? <div className="bq-loading-status" role="status"><span className="bq-loading-spinner" aria-hidden="true"/>Loading bookings…</div> : data.bookings.filter((b) => ["requested", "confirmed"].includes(b.status)).slice(0, 6).length ? <div className="crm-record-list">{data.bookings.filter((b) => ["requested", "confirmed"].includes(b.status)).slice(0, 6).map((item) => <button key={item._id} className="crm-record-row" onClick={() => { setTab("bookings"); setSelected(item); }}><span className="crm-record-avatar">{(item.customer?.name || "?").charAt(0)}</span><span className="crm-record-main"><strong>{item.customer?.name || "Customer"}</strong><small>{item.service} · {dateTime(item.appointmentAt)}</small></span><Status value={item.status}/></button>)}</div> : <Empty>No upcoming bookings</Empty>}
          </section>
          <section className="cms-panel crm-activity-panel"><div className="cms-panel-heading"><div><h2>Recent activity</h2><p>Actions performed in the CRM.</p></div></div>
            {loading ? <div className="bq-loading-status" role="status"><span className="bq-loading-spinner" aria-hidden="true"/>Loading activity…</div> : data.activities.length ? <div className="crm-activity-list">{data.activities.slice(0, 8).map((item) => <div className="crm-activity-row" key={item._id}><span className="crm-activity-dot"/><div><strong>{pretty(item.action)}</strong><p>{item.description}</p><small>{item.performedBy} · {dateTime(item.createdAt)}</small></div></div>)}</div> : <Empty>No activity recorded</Empty>}
          </section>
        </div>
      ) : (
        <section className="cms-panel crm-table-panel">
          <div className="crm-table-toolbar"><div><h2>{pretty(tab)}</h2><p>{filtered.length} record(s)</p></div><div className="crm-filters"><input aria-label="Search CRM" placeholder="Search name, phone, email…" value={query} onChange={(e) => setQuery(e.target.value)}/>{tab !== "customers" && <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}><option value="all">All statuses</option>{(statuses[tab === "bookings" ? "booking" : "enquiry"]).map((s) => <option key={s} value={s}>{pretty(s)}</option>)}</select>}</div></div>
          {loading ? <div className="bq-loading-status" role="status"><span className="bq-loading-spinner" aria-hidden="true"/>Loading {pretty(tab)}…</div> : filtered.length ? <div className="crm-table-scroll"><table className="crm-table"><thead><tr><th>{tab === "customers" ? "Customer" : "Contact"}</th><th>{tab === "enquiries" ? "Enquiry" : tab === "bookings" ? "Service" : "Email"}</th><th>{tab === "customers" ? "Source" : "Status"}</th><th>{tab === "bookings" ? "Appointment" : "Created"}</th><th>Action</th></tr></thead><tbody>{filtered.map((item) => { const person = item.customer || item; return <tr key={item._id}><td><strong>{person.name}</strong><small>{person.phone}</small></td><td>{tab === "enquiries" ? item.subject : tab === "bookings" ? item.service : (person.email || "—")}</td><td>{tab === "customers" ? (person.source || "—") : <Status value={item.status}/>}</td><td>{tab === "bookings" ? dateTime(item.appointmentAt) : dateTime(item.createdAt)}</td><td><button className="crm-action" onClick={() => { setSelected(item); setNote(""); }}>Manage</button></td></tr>; })}</tbody></table></div> : <Empty>No matching {tab}</Empty>}
        </section>
      )}

      {selected && (
        <div className="crm-modal-backdrop" role="presentation" onMouseDown={(e) => { if (e.target === e.currentTarget) setSelected(null); }}>
          <section className="crm-modal" role="dialog" aria-modal="true" aria-labelledby="crm-detail-title">
            <div className="crm-modal-head"><div><span className="cms-kicker">RECORD DETAILS</span><h2 id="crm-detail-title">{selected.customer?.name || selected.name || "Customer"}</h2><p>{selected.customer?.phone || selected.phone || ""} {selected.customer?.email || selected.email ? `· ${selected.customer?.email || selected.email}` : ""}</p></div><button className="crm-close" onClick={() => setSelected(null)} aria-label="Close">×</button></div>
            {selected.customer && <div className="crm-detail-facts"><span>{selected.subject || selected.service || "Customer record"}</span><span>{selected.appointmentAt ? dateTime(selected.appointmentAt) : dateTime(selected.createdAt)}</span></div>}
            {selected.status && <label className="crm-detail-field"><span>Status</span><select value={selected.status} onChange={(e) => updateRecord(tab === "bookings" ? "booking" : "enquiry", selected._id, { status: e.target.value })} disabled={busy}>{(statuses[tab === "bookings" ? "booking" : "enquiry"]).map((s) => <option key={s} value={s}>{pretty(s)}</option>)}</select></label>}
            {selected.message && <div className="crm-detail-message"><strong>Message</strong><p>{selected.message}</p></div>}
            {selected.instructions && <div className="crm-detail-message"><strong>Appointment instructions</strong><p>{selected.instructions}</p></div>}
            {selected.notes?.length > 0 && <div className="crm-detail-message"><strong>Internal notes</strong>{selected.notes.map((n, i) => <p key={i}>{n.body} <small>· {dateTime(n.createdAt)}</small></p>)}</div>}
            {selected.status && <form className="crm-note-form" onSubmit={(e) => { e.preventDefault(); updateRecord(tab === "bookings" ? "booking" : "enquiry", selected._id, { note }); }}><label className="crm-detail-field"><span>Add internal note</span><textarea rows={3} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Add a follow-up note…" /></label><button className="cms-button primary" disabled={busy || !note.trim()}>Add note</button></form>}
            {!selected.status && <div className="crm-detail-message"><strong>Customer record</strong><p>Source: {selected.source || "—"} · Last contact: {dateTime(selected.lastContactAt)}</p></div>}
          </section>
        </div>
      )}

      {modal && (
        <div className="crm-modal-backdrop" role="presentation" onMouseDown={(e) => { if (e.target === e.currentTarget) setModal(""); }}>
          <form className="crm-modal crm-create-form" onSubmit={submitCreate}>
            <div className="crm-modal-head"><div><span className="cms-kicker">NEW CRM RECORD</span><h2>{modal === "booking" ? "Create booking" : "Create enquiry"}</h2><p>Contact details are matched by phone number.</p></div><button type="button" className="crm-close" onClick={() => setModal("")}>×</button></div>
            <div className="crm-form-grid">
              <label className="crm-detail-field"><span>Customer name *</span><input required maxLength={120} value={form.name} onChange={(e) => setForm({...form,name:e.target.value})}/></label>
              <label className="crm-detail-field"><span>Phone *</span><input required maxLength={24} value={form.phone} onChange={(e) => setForm({...form,phone:e.target.value})}/></label>
              <label className="crm-detail-field"><span>Email</span><input type="email" maxLength={254} value={form.email} onChange={(e) => setForm({...form,email:e.target.value})}/></label>
              <label className="crm-detail-field"><span>Source</span><select value={form.source} onChange={(e) => setForm({...form,source:e.target.value})}><option>Website</option><option>Phone</option><option>Walk-in</option><option>WhatsApp</option><option>Referral</option><option>Admin</option></select></label>
              {modal === "enquiry" ? <>
                <label className="crm-detail-field crm-full"><span>Subject</span><input maxLength={160} value={form.subject} onChange={(e) => setForm({...form,subject:e.target.value})} placeholder="e.g. Full body checkup enquiry"/></label>
                <label className="crm-detail-field crm-full"><span>Enquiry message</span><textarea rows={4} maxLength={2000} value={form.message} onChange={(e) => setForm({...form,message:e.target.value})}/></label>
                <label className="crm-detail-field"><span>Priority</span><select value={form.priority} onChange={(e) => setForm({...form,priority:e.target.value})}><option value="low">Low</option><option value="normal">Normal</option><option value="high">High</option></select></label>
              </> : <>
                <label className="crm-detail-field crm-full"><span>Test / service *</span><input required maxLength={160} value={form.service} onChange={(e) => setForm({...form,service:e.target.value})} placeholder="e.g. CBC"/></label>
                <label className="crm-detail-field"><span>Appointment date & time *</span><input required type="datetime-local" value={form.appointmentAt} onChange={(e) => setForm({...form,appointmentAt:e.target.value})}/></label>
                <label className="crm-detail-field"><span>Coordination instructions</span><input maxLength={500} value={form.instructions} onChange={(e) => setForm({...form,instructions:e.target.value})}/></label>
              </>}
            </div>
            <div className="crm-modal-actions"><button type="button" className="cms-button secondary" onClick={() => setModal("")}>Cancel</button><button className="cms-button primary" disabled={busy}>{busy ? "Saving…" : "Save record"}</button></div>
          </form>
        </div>
      )}
    </div>
  );
}
