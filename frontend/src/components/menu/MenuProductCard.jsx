import { useState } from "react";

import {
  Coffee,
  ArrowUpRight,
  Star,
  SlidersHorizontal,
} from "lucide-react";

export function formatMenuPrice(value) {
  const price = Number(value);

  if (value == null || !Number.isFinite(price)) {
    return "Price unavailable";
  }

  return `Rs. ${price.toLocaleString("en-LK", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export default function MenuProductCard({
  product,
  customizable = false,
  onViewDetails,
}) {
  const [imageFailed, setImageFailed] = useState(false);

  const available = product.available === true;

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-3xl border border-border/70 bg-soft-white shadow-soft transition-all duration-300 hover:-translate-y-1 hover:shadow-card">

      {/* Product Image */}

      <div className="relative aspect-[4/3] overflow-hidden bg-cream">
        {product.imageUrl && !imageFailed ? (
          <img
            src={product.imageUrl}
            alt={product.name}
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            onError={() => setImageFailed(true)}
            className={`h-full w-full object-cover transition-transform duration-700 group-hover:scale-105 ${
              available ? "" : "opacity-60"
            }`}
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-3 bg-linear-to-br from-cream to-coffee-light/20 text-coffee-light">
            <Coffee size={52} strokeWidth={1.1} />

            <span className="text-[10px] uppercase tracking-[0.2em]">
              Brew & Bloom
            </span>
          </div>
        )}

        {product.featured && (
          <div className="absolute left-3 top-3 flex items-center gap-1.5 rounded-full bg-caramel px-3 py-2 text-[10px] font-semibold text-espresso shadow-sm">
            <Star size={12} fill="currentColor" />
            Signature
          </div>
        )}

        {!available && (
          <div className="absolute bottom-3 left-3 rounded-full bg-espresso/85 px-3 py-2 text-[10px] font-medium text-white">
            Currently Unavailable
          </div>
        )}
      </div>

      {/* Product Content */}

      <div className="flex flex-1 flex-col p-5">
        <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-coffee-light">
          {product.categoryName || "Our Menu"}
        </p>

        <h3 className="mt-2 text-xl font-semibold text-espresso">
          {product.name}
        </h3>

        <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-muted">
          {product.description ||
            "Freshly prepared for your enjoyment."}
        </p>

        {customizable && (
          <div className="mt-4 flex items-center gap-2 text-xs font-medium text-coffee">
            <SlidersHorizontal size={15} />

            Customizable in-store
          </div>
        )}

        <div className="mt-auto pt-6">

          {/* Price */}

          <p className="text-[10px] uppercase tracking-widest text-muted">
            Starting from
          </p>

          <p className="mt-1 text-xl font-semibold text-coffee">
            {formatMenuPrice(product.basePrice)}
          </p>

          {/* View Details */}

          <button
            type="button"
            onClick={() => onViewDetails(product)}
            className="btn-secondary mt-5 flex w-full items-center justify-center gap-2"
          >
            View Details

            <ArrowUpRight size={17} />
          </button>

        </div>
      </div>
    </article>
  );
}