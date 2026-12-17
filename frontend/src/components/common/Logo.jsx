
import { Coffee } from "lucide-react";
import { Link } from "react-router-dom";

export default function Logo({ light = false }) {
  return (
    <Link
      to="/"
      aria-label="Brew and Bloom home"
      className="inline-flex shrink-0 items-center gap-2.5 sm:gap-3"
    >
      <div
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full border transition-colors duration-300 sm:h-11 sm:w-11 ${
          light
            ? "border-caramel/50 bg-white/10 text-caramel"
            : "border-espresso bg-espresso text-caramel"
        }`}
      >
        <Coffee size={23} strokeWidth={1.6} />
      </div>

      <div>
        <div
          className={`font-heading text-base font-bold leading-tight tracking-tight sm:text-xl ${
            light
              ? "text-soft-white"
              : "text-espresso"
          }`}
        >
          Brew & Bloom
        </div>

        <div
          className={`mt-1 text-[8px] font-medium uppercase tracking-[0.18em] sm:text-[9px] ${
            light
              ? "text-caramel"
              : "text-coffee"
          }`}
        >
          Coffee & Moments
        </div>
      </div>
    </Link>
  );
}
