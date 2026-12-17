import { Coffee, Sparkles } from "lucide-react";

export default function CoffeeBuilderHero() {
  return (
    <section className="relative overflow-hidden bg-espresso py-14 text-soft-white md:py-20">

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-coffee/40 blur-3xl"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-40 -right-20 h-96 w-96 rounded-full bg-caramel/15 blur-3xl"
      />

      <div className="section-container relative text-center">

        <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-caramel/30 bg-white/5 px-4 py-2 text-xs font-medium uppercase tracking-[0.2em] text-caramel">
          <Sparkles size={14} />
          Crafted by you
        </div>

        <h1 className="text-3xl font-semibold leading-tight md:text-5xl lg:text-6xl">
          Build Your Perfect
          <span className="mt-2 block text-caramel">
            Coffee
          </span>
        </h1>

        <p className="mx-auto mt-5 max-w-2xl text-sm leading-relaxed text-cream/70 md:text-base">
          From your favorite coffee to the little details that make
          it yours. Customize every sip and create something
          beautifully personal.
        </p>

        <div className="mt-7 flex items-center justify-center gap-3 text-caramel">
          <span className="h-px w-12 bg-caramel/40" />
          <Coffee size={22} strokeWidth={1.5} />
          <span className="h-px w-12 bg-caramel/40" />
        </div>

      </div>
    </section>
  );
}