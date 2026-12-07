export default function Loading() {
  return (
    <main className="bq-route-loading" aria-label="Loading page" aria-busy="true">
      <div className="bq-loading-status"><span className="bq-loading-spinner" aria-hidden="true" /> Loading BioQuest…</div>
      <div className="bq-loading-grid">
        {[0, 1, 2].map((item) => <section className="bq-loading-card" key={item}>
          <div className="bq-skeleton bq-loading-image" />
          <div className="bq-skeleton bq-loading-line medium" />
          <div className="bq-skeleton bq-loading-line long" />
          <div className="bq-skeleton bq-loading-line long" />
          <div className="bq-skeleton bq-loading-line short" />
        </section>)}
      </div>
    </main>
  );
}