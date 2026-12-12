import {
  ArrowRight,
  Coffee,
  ShoppingBag,
  Sparkles,
} from "lucide-react";

import { Link } from "react-router-dom";

export default function CartEmptyState() {
  return (
    <section className="relative overflow-hidden rounded-[2rem] border border-border bg-soft-white px-6 py-16 text-center shadow-soft md:py-24">

      <div
        aria-hidden="true"
        className="absolute -left-20 -top-20 h-64 w-64 rounded-full bg-caramel/10 blur-3xl"
      />

      <div
        aria-hidden="true"
        className="absolute -bottom-20 -right-20 h-64 w-64 rounded-full bg-sage/10 blur-3xl"
      />

      <div className="relative mx-auto max-w-lg">

        <div className="relative mx-auto flex h-32 w-32 items-center justify-center rounded-full bg-cream">

          <ShoppingBag
            size={56}
            strokeWidth={1.3}
            className="text-coffee"
          />

          <div className="absolute -right-2 top-2 flex h-11 w-11 items-center justify-center rounded-full bg-caramel text-espresso shadow-card">

            <Coffee size={22} />

          </div>

          <Sparkles
            size={22}
            className="absolute -left-4 bottom-2 text-caramel"
          />

        </div>

        <p className="mt-8 text-xs font-medium uppercase tracking-[0.25em] text-coffee-light">

          Something Delicious Awaits

        </p>

        <h2 className="mt-3 text-3xl font-semibold tracking-tight text-espresso md:text-4xl">

          Your cart is empty

        </h2>

        <p className="mx-auto mt-4 max-w-sm text-sm leading-relaxed text-muted">

          A perfect cup of coffee, a freshly baked treat,
          or something uniquely yours. Let's fill your cart
          with a little happiness.

        </p>

        <div className="mt-8 flex flex-wrap justify-center gap-3">

          <Link
            to="/menu"
            className="btn-primary"
          >

            Explore Menu

            <ArrowRight size={17} />

          </Link>

          <Link
            to="/customize"
            className="btn-secondary"
          >

            <Coffee size={17} />

            Craft Your Coffee

          </Link>

        </div>

      </div>

    </section>
  );
}