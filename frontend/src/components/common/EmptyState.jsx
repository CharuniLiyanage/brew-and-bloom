import {
  Coffee,
  ArrowRight,
} from "lucide-react";

import { Link } from "react-router-dom";

export default function EmptyState({
  icon: Icon = Coffee,
  eyebrow = "Brew & Bloom",
  title = "Nothing here yet",
  description = "",
  actionLabel,
  actionTo,
  onAction,
  compact = false,
  className = "",
}) {
  return (
    <section
      className={`
        relative isolate overflow-hidden
        rounded-[2rem] border border-border
        bg-soft-white px-6 text-center
        shadow-soft
        ${compact ? "py-8" : "py-14 sm:py-20"}
        ${className}
      `}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-20 -top-20 -z-10 h-64 w-64 rounded-full bg-caramel/10 blur-3xl"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-20 -right-20 -z-10 h-64 w-64 rounded-full bg-sage/10 blur-3xl"
      />

      <div className="mx-auto max-w-md">

        <div
          className={`
            mx-auto flex items-center justify-center
            rounded-full bg-cream text-coffee
            ${compact ? "h-16 w-16" : "h-24 w-24"}
          `}
        >
          <Icon
            size={compact ? 28 : 44}
            strokeWidth={1.5}
            aria-hidden="true"
          />
        </div>

        {eyebrow && (
          <p className="section-eyebrow mt-6">
            {eyebrow}
          </p>
        )}

        <h2
          className={`
            mt-3 font-semibold tracking-tight
            text-espresso
            ${compact ? "text-xl" : "text-2xl sm:text-3xl"}
          `}
        >
          {title}
        </h2>

        {description && (
          <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-muted">
            {description}
          </p>
        )}

        {actionLabel && actionTo && (
          <Link
            to={actionTo}
            className="btn-primary mt-7 min-h-12"
          >
            {actionLabel}
            <ArrowRight size={17} />
          </Link>
        )}

        {actionLabel &&
          !actionTo &&
          typeof onAction === "function" && (
            <button
              type="button"
              onClick={onAction}
              className="btn-primary mt-7 min-h-12"
            >
              {actionLabel}
              <ArrowRight size={17} />
            </button>
          )}

      </div>
    </section>
  );
}