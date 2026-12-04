"use client";

import { useState } from "react";
import CrmWorkspace from "./CrmWorkspace";
import WebsiteContentManager from "./WebsiteContentManager";

export default function AdminWorkspace() {
  const [area, setArea] = useState("crm");
  return <div className="admin-workspace">
    <div className="admin-area-switch" role="tablist" aria-label="Admin areas">
      <button role="tab" aria-selected={area === "crm"} className={area === "crm" ? "active" : ""} onClick={() => setArea("crm")}>CRM workspace</button>
      <button role="tab" aria-selected={area === "content"} className={area === "content" ? "active" : ""} onClick={() => setArea("content")}>Website content</button>
    </div>
    {area === "crm" ? <CrmWorkspace /> : <WebsiteContentManager />}
  </div>;
}
