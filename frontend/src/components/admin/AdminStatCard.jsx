
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";

const variants = {
  coffee: {
    iconBackground: "bg-coffee/10",
    iconColor: "text-coffee",
    accent: "bg-coffee",
  },
  caramel: {
    iconBackground: "bg-caramel/20",
    iconColor: "text-[#A66B35]",
    accent: "bg-caramel",
  },
  sage: {
    iconBackground: "bg-sage/25",
    iconColor: "text-success",
    accent: "bg-sage",
  },
  amber: {
    iconBackground: "bg-warning/15",
    iconColor: "text-[#B58336]",
    accent: "bg-warning",
  },
  danger: {
    iconBackground: "bg-danger/10",
    iconColor: "text-danger",
    accent: "bg-danger",
  },
};

export default function AdminStatCard({
  title,
  value,
  icon: Icon,
  description,
  variant = "coffee",
  link,
  linkLabel = "View details",
  loading = false,
  className = "",
}) {
  const theme = variants[variant] || variants.coffee;

  return (
    <article
      aria-busy={loading}
      className={`group relative flex h-full min-w-0
        flex-col overflow-hidden rounded-2xl
        border border-border/80 bg-soft-white
        p-5 shadow-soft transition-all duration-300
        hover:-translate-y-0.5 hover:shadow-card
        motion-reduce:transform-none
        sm:p-6 ${className}`}
    >
      {/* Decorative Accent */}
      <div
        aria-hidden="true"
        className={`absolute inset-x-0 top-0 h-[3px]
          opacity-70 ${theme.accent}`}
      />

      {/* Card Header */}
      <div className="flex items-center justify-between gap-3">

        <p
          className="min-w-0 text-xs font-medium
            leading-relaxed text-muted sm:text-sm"
        >
          {title}
        </p>

        {Icon && (
          <div
            className={`flex h-11 w-11 shrink-0
              items-center justify-center rounded-xl
              transition-transform duration-300
              group-hover:scale-105
              motion-reduce:transform-none
              sm:h-12 sm:w-12
              ${theme.iconBackground}
              ${theme.iconColor}`}
          >
            <Icon
              size={22}
              strokeWidth={1.8}
              aria-hidden="true"
            />
          </div>
        )}
      </div>

      {/* Statistic Value */}
      <div className="mt-5">
        {loading ? (
          <div
            aria-label="Loading statistic"
            className="h-10 w-24 animate-pulse
              rounded-lg bg-border/70
              motion-reduce:animate-none"
          />
        ) : (
          <p
            className="break-words text-3xl font-semibold
              leading-tight tracking-tight text-espresso
              tabular-nums sm:text-4xl"
          >
            {value ?? "—"}
          </p>
        )}
      </div>

      {/* Description */}
      <div className="mt-3 flex-1">
        {loading ? (
          <div
            aria-hidden="true"
            className="h-3 w-3/4 animate-pulse
              rounded bg-border/60
              motion-reduce:animate-none"
          />
        ) : (
          description && (
            <p
              className="text-xs leading-relaxed
                text-muted"
            >
              {description}
            </p>
          )
        )}
      </div>

      {/* Optional Navigation Link */}
      {link && (
        <div className="mt-5 border-t border-border/70 pt-4">
          <Link
            to={link}
            className="flex items-center justify-between
              gap-2 rounded-md text-xs font-semibold
              text-coffee transition-colors
              hover:text-espresso"
          >
            <span>{linkLabel}</span>

            <ArrowUpRight
              size={16}
              strokeWidth={1.8}
              aria-hidden="true"
              className="shrink-0 transition-transform
                duration-200 group-hover:translate-x-0.5
                group-hover:-translate-y-0.5
                motion-reduce:transform-none"
            />
          </Link>
        </div>
      )}
    </article>
  );
}
