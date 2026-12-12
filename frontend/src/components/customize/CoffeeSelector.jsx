import { Check, Coffee } from "lucide-react";

export default function CoffeeSelector({
  products = [],
  selectedSlug,
  onSelect,
  disabled = false,
}) {
  return (
    <section className="rounded-2xl border border-border bg-soft-white p-5 shadow-soft md:p-6">

      <div className="mb-5 flex items-center gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-cream text-sm font-semibold text-coffee">
          01
        </span>

        <div>
          <h2 className="text-base font-semibold text-espresso">
            Choose Your Coffee
          </h2>

          <p className="mt-1 text-xs text-muted">
            Start with your favorite drink.
          </p>
        </div>
      </div>

      {products.length === 0 ? (
        <div className="rounded-xl bg-cream p-6 text-center text-sm text-muted">
          No customizable products are currently available.
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">

          {products.map((product) => {
            const selected = selectedSlug === product.slug;

            return (
              <button
                key={product.id}
                type="button"
                disabled={disabled}
                aria-pressed={selected}
                onClick={() => onSelect(product.slug)}
                className={`group relative overflow-hidden rounded-xl border-2 text-left transition-all duration-300 disabled:opacity-50 ${
                  selected
                    ? "border-caramel bg-cream shadow-card"
                    : "border-border bg-soft-white hover:border-coffee-light"
                }`}
              >

                <div className="relative aspect-[5/4] overflow-hidden bg-cream">

                  {product.imageUrl ? (
                    <img
                      src={product.imageUrl}
                      alt={product.name}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      onError={(event) => {
                        event.currentTarget.style.display = "none";
                      }}
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-coffee-light">
                      <Coffee size={40} strokeWidth={1.3} />
                    </div>
                  )}

                  {selected && (
                    <span className="absolute right-2 top-2 flex h-6 w-6 items-center justify-center rounded-full bg-espresso text-white">
                      <Check size={14} />
                    </span>
                  )}

                </div>

                <div className="p-3">

                  <h3 className="text-xs font-semibold text-espresso sm:text-sm">
                    {product.name}
                  </h3>

                  <p className="mt-1 text-xs text-coffee">
                    Base Rs. {Number(product.basePrice).toLocaleString("en-LK", {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                  </p>

                </div>

              </button>
            );
          })}

        </div>
      )}

    </section>
  );
}