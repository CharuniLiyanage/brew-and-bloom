
import { Coffee, ArrowLeft, Construction } from "lucide-react";
import { Link } from "react-router-dom";

export default function PlaceholderPage({ title }) {
  return (
    <section className="flex min-h-screen items-center justify-center bg-cream px-6 py-16">
      <div className="w-full max-w-lg rounded-3xl bg-soft-white p-10 text-center shadow-premium">

        <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-espresso text-caramel">
          <Coffee size={36} strokeWidth={1.5} />
        </div>

        <div className="mb-4 flex items-center justify-center gap-2 text-coffee">
          <Construction size={16} />

          <span className="text-xs font-semibold uppercase tracking-widest">
            Under Development
          </span>
        </div>

        <h1 className="font-heading text-4xl font-semibold text-espresso">
          {title}
        </h1>

        <p className="mt-4 leading-relaxed text-muted">
          Something wonderful is brewing.
          This page will be available soon.
        </p>

        <Link to="/" className="btn-primary mt-8">
          <ArrowLeft size={17} />
          Back to Home
        </Link>

      </div>
    </section>
  );
}
