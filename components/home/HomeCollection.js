const steps = [
  ["1", "Choose your tests", "Pick a package or tell us what you need help with."],
  ["2", "Pick a time", "Select your preferred date, window, and location."],
  ["3", "Relax, we come to you", "Get your sample collected safely and track your report."],
];

export default function HomeCollection() {
  return (
    <section className="bg-slate-50 py-16 sm:py-20 lg:py-24" id="collection">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-9 flex animate-bq-fade-up flex-col justify-between gap-4 md:flex-row md:items-end">
          <div><div className="mb-2 text-xs font-extrabold uppercase tracking-[.15em] text-amber-600">Care, at your door</div><h2 className="font-display text-3xl font-extrabold leading-tight tracking-tight text-bioquest-navy sm:text-4xl">Home sample collection.</h2></div>
          <p className="max-w-md text-sm leading-7 text-slate-600 sm:text-base">No waiting rooms, no extra travel. Our trained phlebotomists come to you at a time that works for your routine.</p>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {steps.map(([number, title, description]) => <article key={number} className="group "rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition duration-300 ease-out hover:-translate-y-2 hover:border-amber-300 hover:shadow-xl motion-safe:animate-bq-fade-up" style={{ animationDelay: `${Number(number) * 100}ms` }}>
            <span className="mb-5 grid size-10 place-items-center rounded-full bg-bioquest-gold font-display text-lg font-extrabold text-bioquest-navy transition duration-300 group-hover:rotate-6 group-hover:scale-110">{number}</span>
            <h3 className="mb-2 text-base font-bold text-bioquest-navy">{title}</h3>
            <p className="text-sm leading-6 text-slate-500">{description}</p>
          </article>)}
        </div>
      </div>
    </section>
  );
}