
import { Coffee, ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";

export default function NotFoundPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-cream px-6">

      <div className="max-w-lg text-center">

        <Coffee
          size={75}
          strokeWidth={1.2}
          className="mx-auto mb-6 text-coffee"
        />

        <h1 className="font-heading text-8xl font-bold text-espresso md:text-9xl">
          404
        </h1>

        <h2 className="mt-5 font-heading text-3xl text-coffee">
          Looks like your coffee went cold.
        </h2>

        <p className="mt-4 text-muted">
          The page you are looking for could not be found.
          Let's get you back to something freshly brewed.
        </p>

        <Link to="/" className="btn-primary mt-8">
          <ArrowLeft size={18} />
          Back to Home
        </Link>

      </div>

    </main>
  );
}
