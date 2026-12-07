import Link from "next/link";

export default function NotFound() {
  return (
    <main className="site-status-page">
      <span className="site-status-code">404</span>
      <h1>We can’t find that page.</h1>
      <p>The page may have moved, or the link may be incorrect. You can return to BioQuest Diagnostics or explore our services.</p>
      <div className="site-status-actions">
        <Link href="/" className="btn primary">Back to Home</Link>
        <Link href="/contact" className="btn outline">Contact Us</Link>
      </div>
    </main>
  );
}
