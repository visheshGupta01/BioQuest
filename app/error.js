"use client";

import { useEffect } from "react";

export default function Error({ error, reset }) {
  useEffect(() => {
    console.error("BioQuest visitor page error:", error);
  }, [error]);

  return (
    <main className="site-status-page" role="alert">
      <span className="site-status-code">!</span>
      <h1>Something went wrong.</h1>
      <p>We couldn’t load this page right now. Please try again, or contact BioQuest Diagnostics if the problem continues.</p>
      <div className="site-status-actions">
        <button type="button" className="btn primary" onClick={() => reset()}>Try Again</button>
        <a href="/" className="btn outline">Back to Home</a>
      </div>
    </main>
  );
}
