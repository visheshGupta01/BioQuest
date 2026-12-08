"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authClient } from "../../lib/auth-client";
import CrmWorkspace from "./CrmWorkspace";
import WebsiteContentManager from "./WebsiteContentManager";

export default function AdminWorkspace() {
  const [area, setArea] = useState("crm");
  const [signingOut, setSigningOut] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const router = useRouter();

  async function signOut() {
    setSigningOut(true);
    try {
      await authClient.signOut();
      router.replace("/admin/login");
      router.refresh();
    } finally {
      setSigningOut(false);
    }
  }

  return (
    <div className={`bq-admin-shell ${sidebarCollapsed ? "sidebar-collapsed" : ""} ${mobileSidebarOpen ? "mobile-sidebar-open" : ""}`}>
      {mobileSidebarOpen && <button className="bq-admin-sidebar-backdrop" aria-label="Close navigation" onClick={() => setMobileSidebarOpen(false)} />}
      <aside className="bq-admin-sidebar">
        <Link href="/" className="bq-admin-brand" aria-label="BioQuest home">
          <span className="bq-admin-brand-mark"><img src="/logo.png" alt="" /></span>
          <span className="bq-admin-brand-copy"><strong>BIOQUEST</strong><small>DIAGNOSTICS</small></span>
        </Link>
        <div className="bq-admin-sidebar-label">MANAGEMENT</div>
        <nav className="bq-admin-nav" aria-label="Admin navigation">
          <button title="CRM workspace" className={area === "crm" ? "active" : ""} onClick={() => { setArea("crm"); setMobileSidebarOpen(false); }}><span className="bq-admin-nav-icon">▦</span><span><strong>CRM workspace</strong><small>Enquiries & appointments</small></span><i>›</i></button>
          <button title="Website content" className={area === "content" ? "active" : ""} onClick={() => { setArea("content"); setMobileSidebarOpen(false); }}><span className="bq-admin-nav-icon">✧</span><span><strong>Website content</strong><small>Homepage & site sections</small></span><i>›</i></button>
        </nav>
        <div className="bq-admin-sidebar-bottom">
          <div className="bq-admin-secure"><span className="bq-admin-secure-dot"/><span><strong>Secure workspace</strong><small>Administrator access</small></span></div>
          <button className="bq-admin-signout" onClick={signOut} disabled={signingOut}>↗ {signingOut ? "Signing out…" : "Sign out"}</button>
        </div>
      </aside>

      <div className="bq-admin-main">
        <header className="bq-admin-topbar">
          <div className="bq-admin-topbar-left">
            <button className="bq-admin-sidebar-toggle" type="button" aria-label="Toggle navigation sidebar" onClick={() => {
              if (window.matchMedia("(max-width: 700px)").matches) setMobileSidebarOpen((open) => !open);
              else setSidebarCollapsed((collapsed) => !collapsed);
            }}>☰<span>Menu</span></button>
            <div className="bq-admin-topbar-title"><span>BioQuest</span><b>/</b>{area === "crm" ? "CRM workspace" : "Website content"}</div>
          </div>
          <div className="bq-admin-topbar-actions">
            <span className="bq-admin-live"><i/> System ready</span>
            <Link href="/" target="_blank" rel="noreferrer" className="bq-admin-view-site">View website <span>↗</span></Link>
            <span className="bq-admin-user-avatar">B</span>
          </div>
        </header>
        <main className="bq-admin-content">
          <div className="bq-admin-mobile-brand">
            <span className="bq-admin-brand-mark">B<span>.</span></span>
            <strong>BIOQUEST ADMIN</strong>
          </div>
          <div className="bq-admin-mobile-nav">
            <button className={area === "crm" ? "active" : ""} onClick={() => setArea("crm")}>CRM workspace</button>
            <button className={area === "content" ? "active" : ""} onClick={() => setArea("content")}>Website content</button>
          </div>
          {area === "crm" ? <CrmWorkspace /> : <WebsiteContentManager />}
          <footer className="bq-admin-footer"><span>© {new Date().getFullYear()} BioQuest Diagnostics</span><span>Care • Precision • Trust</span></footer>
        </main>
      </div>
    </div>
  );
}
