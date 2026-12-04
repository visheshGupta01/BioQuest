export default function Hero({ content }) {
  const hero = content || {};
  const heading = hero.heading || "Test Today • Healthier Tomorrow";
  const headingParts = heading.split("•");

  return (
    <section id="home" className="overflow-hidden bg-[linear-gradient(108deg,#f7fbfd_0%,#fff_57%,#fff7dd_100%)]">
      <div className="mx-auto grid min-h-[570px] w-full max-w-7xl items-center gap-12 px-4 py-14 sm:px-6 lg:grid-cols-[1.03fr_.97fr] lg:gap-14 lg:px-8 lg:py-20">
        <div className="relative z-10 animate-bq-fade-up">
          <div className="mb-5 text-xs font-extrabold uppercase tracking-[.15em] text-amber-600 animate-bq-fade-in">{hero.eyebrow || "Trusted diagnostics · Thoughtful care"}</div>
          <h1 className="mb-6 max-w-3xl font-display text-[clamp(2.65rem,5.3vw,4.5rem)] font-extrabold leading-[1.06] tracking-[-.055em] text-bioquest-navy">
            {headingParts.length > 1 ? <>{headingParts[0].trim()} <span className="text-amber-500">•</span><br />{headingParts.slice(1).join("•").trim()}</> : heading}
          </h1>
          <p className="mb-8 max-w-xl text-base leading-8 text-slate-600 sm:text-lg">{hero.description || "Reliable answers for better health decisions. From routine checkups to advanced diagnostics, BioQuest brings clarity closer to you."}</p>
          <div className="flex flex-col flex-wrap gap-3 sm:flex-row">
            <a className="inline-flex items-center justify-center gap-2 rounded-xl bg-bioquest-navy px-6 py-4 text-sm font-bold text-white shadow-lg shadow-slate-900/15 transition hover:-translate-y-1 hover:bg-blue-950" href={hero.primaryHref || "#book"}>{hero.primaryLabel || "Book a Test"} <span>→</span></a>
            <a className="inline-flex items-center justify-center rounded-xl bg-bioquest-gold px-6 py-4 text-sm font-bold text-bioquest-navy shadow-sm transition hover:-translate-y-1 hover:bg-amber-300" href={hero.secondaryHref || "#packages"}>{hero.secondaryLabel || "View Test Packages"}</a>
          </div>
        </div>
        <div className="relative mx-2 lg:mx-0">
          <img className="h-[290px] w-full rounded-[26px_26px_26px_70px] object-cover shadow-[0_22px_55px_rgba(7,35,59,.16)] transition duration-700 ease-out hover:scale-[1.025] hover:shadow-[0_28px_65px_rgba(7,35,59,.22)] motion-safe:animate-bq-fade-in sm:h-[380px] lg:h-[410px]" src={hero.image || "https://images.unsplash.com/photo-1602052577122-f73b9710adba?auto=format&fit=crop&w=1200&q=90"} alt={hero.imageAlt || "BioQuest diagnostic laboratory with professional testing equipment"} />
          <div className="absolute -bottom-5 right-0 -z-10 size-32 rounded-full border-[16px] border-bioquest-gold sm:-right-4 sm:size-40" />
          <div className="absolute -bottom-5 left-3 flex items-center gap-3 rounded-2xl bg-white px-4 py-3 text-xs font-bold text-bioquest-navy shadow-xl motion-safe:animate-bq-float sm:bottom-7 sm:-left-7 sm:px-5 sm:py-4 sm:text-sm">
            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-amber-100 text-lg text-amber-600">✓</span>
            <span>{hero.trustLine || "Accurate results."}<br /><small className="font-medium text-slate-500">{hero.trustSubline || "Care you can count on."}</small></span>
          </div>
        </div>
      </div>
    </section>
  );
}