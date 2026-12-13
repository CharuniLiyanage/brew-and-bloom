import { Check, Coffee } from "lucide-react";

export default function SizeSelector({
  sizes = [],
  selectedSizeId,
  onSelect,
  disabled = false,
}) {
  if (sizes.length === 0) return null;

  return (
    <section className="kiosk-size-selector w-full min-w-0 rounded-2xl border border-border bg-soft-white p-3 shadow-soft sm:p-4 xl:p-6">

      <div className="mb-5 flex items-center gap-3">

        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-cream text-sm font-semibold text-coffee">
          02
        </span>

        <div>
          <h2 className="text-base font-semibold text-espresso">
            Select Your Size
          </h2>

          <p className="mt-1 text-xs text-muted">
            Find the perfect size for your moment.
          </p>
        </div>

      </div>

      <div className="grid w-full min-w-0 grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-3">

        {sizes.map((size, index) => {
          const selected = selectedSizeId === size.id;

          return (
            <button
              key={size.id}
              type="button"
              disabled={disabled}
              aria-pressed={selected}
              onClick={() => onSelect(size.id)}
              className={`relative flex w-full min-w-0 min-h-32 flex-col items-center justify-center rounded-xl border-2 p-2 sm:min-h-36 sm:p-3 transition-all duration-300 disabled:opacity-50 ${
                selected
                  ? "border-coffee bg-coffee text-soft-white shadow-card"
                  : "border-border bg-cream/50 text-coffee hover:border-coffee-light"
              }`}
            >

              {selected && (
                <Check
                  size={16}
                  className="absolute right-2 top-2"
                />
              )}

              <Coffee
                size={Math.min(30 + index * 7, 51)}
                strokeWidth={1.5}
              />

              <span className="mt-2 max-w-full break-words text-center text-xs font-semibold sm:text-sm">
                {size.name}
              </span>

              {size.volumeMl && (
                <span className="mt-1 text-xs opacity-70">
                  {size.volumeMl} ml
                </span>
              )}

              <span className="mt-2 max-w-full break-words text-center text-xs font-medium">
                Rs. {Number(size.price).toLocaleString("en-LK", {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </span>

              {size.defaultSize && (
                <span
                  className={`mt-2 max-w-full break-words rounded-full px-1.5 py-1 text-center text-[9px] ${
                    selected
                      ? "bg-white/15"
                      : "bg-border text-coffee"
                  }`}
                >
                  Recommended
                </span>
              )}

            </button>
          );
        })}

      </div>

    </section>
  );
}