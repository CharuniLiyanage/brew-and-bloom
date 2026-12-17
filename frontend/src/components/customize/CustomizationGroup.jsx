import {
  Check,
  Circle,
  CircleCheck,
  SlidersHorizontal,
} from "lucide-react";

export default function CustomizationGroup({
  group,
  selectedIds = [],
  onToggle,
  disabled = false,
}) {
  const isSingleSelection = group.maxSelections === 1;

  const selectedCount = selectedIds.length;

  const maximumReached =
    selectedCount >= group.maxSelections;

  const minimumSatisfied =
    selectedCount >= group.minSelections;

  function getSelectionDescription() {
    if (group.minSelections === 1 && group.maxSelections === 1) {
      return "Select one option";
    }

    if (group.minSelections === 0) {
      return `Optional · Select up to ${group.maxSelections}`;
    }

    return `Select ${group.minSelections}–${group.maxSelections} options`;
  }

  return (
    <section className="kiosk-option-group w-full min-w-0 rounded-2xl border border-border bg-soft-white p-3 shadow-soft sm:p-4 xl:p-6">

      <div className="mb-4 flex min-w-0 flex-wrap items-start justify-between gap-2">

        <div className="flex min-w-0 items-center gap-2 sm:gap-3">

          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-cream text-coffee">
            <SlidersHorizontal size={18} />
          </div>

          <div>

            <h3 className="text-base font-semibold text-espresso">
              {group.name}
            </h3>

            <p className="mt-1 text-xs text-muted">
              {getSelectionDescription()}
            </p>

          </div>

        </div>

        <span className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-medium ${
          minimumSatisfied
            ? "bg-sage/20 text-success"
            : "bg-caramel/15 text-coffee"
        }`}>
          {selectedCount}/{group.maxSelections}
        </span>

      </div>

      {group.description && (
        <p className="mb-4 text-xs leading-relaxed text-muted">
          {group.description}
        </p>
      )}

      <div className="space-y-2">

        {group.options.map((option) => {
          const selected = selectedIds.includes(option.id);

          const optionDisabled =
            disabled ||
            group.maxSelections === 0 ||
            (!isSingleSelection && maximumReached && !selected);

          return (
            <button
              key={option.id}
              type="button"
              disabled={optionDisabled}
              aria-pressed={selected}
              onClick={() => onToggle(group.id, option.id)}
              className={`kiosk-option-row grid w-full min-w-0 grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2 rounded-xl border p-2 sm:flex sm:gap-3 sm:p-3 text-left transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-40 ${
                selected
                  ? "border-caramel bg-cream"
                  : "border-border bg-soft-white hover:border-coffee-light hover:bg-cream/50"
              }`}
            >

              <div className="shrink-0 text-coffee">

                {isSingleSelection ? (
                  selected ? (
                    <CircleCheck size={20} />
                  ) : (
                    <Circle size={20} />
                  )
                ) : (
                  <span className={`flex h-5 w-5 items-center justify-center rounded-md border ${
                    selected
                      ? "border-coffee bg-coffee text-white"
                      : "border-coffee-light"
                  }`}>
                    {selected && <Check size={14} />}
                  </span>
                )}

              </div>

              {option.imageUrl && (
                <img
                  src={option.imageUrl}
                  alt=""
                  loading="lazy"
                  className="hidden h-10 w-10 shrink-0 rounded-lg object-cover sm:block"
                  onError={(event) => {
                    event.currentTarget.style.display = "none";
                  }}
                />
              )}

              <div className="min-w-0 flex-1">

                <p className="break-words text-xs font-medium text-espresso sm:text-sm">
                  {option.name}
                </p>

                {option.description && (
                  <p className="mt-1 text-xs leading-relaxed text-muted">
                    {option.description}
                  </p>
                )}

              </div>

              <span className="max-w-[90px] break-words text-right text-[10px] font-medium text-coffee sm:max-w-none sm:shrink-0 sm:text-xs">

                {Number(option.additionalPrice) === 0
                  ? "Included"
                  : `+ Rs. ${Number(option.additionalPrice).toLocaleString("en-LK", {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}`}

              </span>

            </button>
          );
        })}

        {group.options.length === 0 && (
          <p className="rounded-xl bg-cream p-4 text-sm text-muted">
            No options are currently available.
          </p>
        )}

      </div>

      {!minimumSatisfied && (
        <p className="mt-3 text-xs text-danger">
          Please select at least {group.minSelections} option(s).
        </p>
      )}

      {!isSingleSelection &&
        maximumReached &&
        group.maxSelections > 0 && (
          <p className="mt-3 text-xs text-muted">
            Maximum selections reached. Deselect an option to choose another.
          </p>
        )}

    </section>
  );
}