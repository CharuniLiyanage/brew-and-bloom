import { useState } from "react";

import {
  Coffee,
  ArrowUpRight,
  Star,
  SlidersHorizontal,
  Layers,
} from "lucide-react";

import MenuOrderButton from "./MenuOrderButton";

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
  onOrder,
  isAuthenticated = false,
  isStaffAccount = false,
  isAdding = false,
  orderDisabled = false,
}) {
  const [imageFailed, setImageFailed] =
    useState(false);

  const available = product.available === true;

  return (
    <article
      className="group flex h-full flex-col
        overflow-hidden rounded-3xl border
        border-border/70 bg-soft-white shadow-soft
        transition-all duration-300
        hover:-translate-y-1 hover:shadow-card"
    >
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
            className={`h-full w-full object-cover
              transition-transform duration-700
              group-hover:scale-105 ${
                available ? "" : "opacity-60"
              }`}
          />
        ) : (
          <div
            className="flex h-full w-full flex-col
              items-center justify-center gap-3
              bg-gradient-to-br from-cream
              to-coffee-light/20 text-coffee-light"
          >
            <Coffee size={52} strokeWidth={1.1} />

            <span className="text-[10px] uppercase tracking-[0.2em]">
              Brew & Bloom
            </span>
          </div>
        )}

        {product.featured && (
          <div
            className="absolute left-3 top-3
              flex items-center gap-1.5 rounded-full
              bg-caramel px-3 py-2 text-[10px]
              font-semibold text-espresso shadow-sm"
          >
            <Star size={12} fill="currentColor" />
            Signature
          </div>
        )}

        {!available && (
          <div
            className="absolute bottom-3 left-3
              rounded-full bg-espresso/85 px-3 py-2
              text-[10px] font-medium text-white"
          >
            Currently Unavailable
          </div>
        )}
      </div>

      {/* Product Content */}

      <div className="flex flex-1 flex-col p-5">
        <p
          className="text-[10px] font-medium
            uppercase tracking-[0.18em] text-coffee-light"
        >
          {product.categoryName || "Our Menu"}
        </p>

        <h3 className="mt-2 text-lg font-semibold leading-snug text-espresso">
          {product.name}
        </h3>

        <p className="mt-2 line-clamp-2 min-h-10 text-xs leading-6 text-muted">
          {product.description ||
            "Lovingly crafted for your enjoyment."}
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          {customizable && (
            <span
              className="inline-flex items-center
                gap-1 rounded-full bg-sage/20
                px-2.5 py-1.5 text-[10px]
                font-medium text-success"
            >
              <SlidersHorizontal size={11} />
              Customizable
            </span>
          )}

          {product.hasSizes && (
            <span
              className="inline-flex items-center
                gap-1 rounded-full bg-cream
                px-2.5 py-1.5 text-[10px]
                font-medium text-coffee"
            >
              <Layers size={11} />
              Size Options
            </span>
          )}
        </div>

        <div className="mt-auto pt-5">
          <div
            className="flex items-center justify-between
              gap-3 border-t border-border pt-4"
          >
            <div>
              <p className="text-[10px] text-muted">
                Base price
              </p>

              <p className="mt-1 text-lg font-semibold text-coffee">
                {formatMenuPrice(product.basePrice)}
              </p>
            </div>

            <button
              type="button"
              onClick={() => onViewDetails(product)}
              aria-label={`View details for ${product.name}`}
              className="flex h-11 w-11 shrink-0
                items-center justify-center rounded-full
                bg-espresso text-soft-white transition
                hover:bg-caramel hover:text-espresso"
            >
              <ArrowUpRight size={20} />
            </button>
          </div>

          {/* Ordering Button */}

          <MenuOrderButton
            product={product}
            customizable={customizable}
            configurationRequired={
              !customizable &&
              (product.hasSizes || product.customizable)
            }
            isAuthenticated={isAuthenticated}
            isStaffAccount={isStaffAccount}
            isAdding={isAdding}
            disabled={orderDisabled}
            onClick={() => onOrder(product)}
            className="mt-4"
          />

          {/* View Details */}

          <button
            type="button"
            onClick={() => onViewDetails(product)}
            className="mt-2 w-full rounded-full
              border border-coffee/30 px-4 py-3
              text-xs font-semibold text-coffee
              transition hover:bg-coffee hover:text-white"
          >
            View Details
          </button>
        </div>
      </div>
    </article>
  );
}