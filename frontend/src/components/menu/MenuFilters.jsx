
import {
  Search,
  SlidersHorizontal,
  X,
  ArrowDownUp,
} from "lucide-react";

export default function MenuFilters({
  filters,
  onChange,
  onReset,
}) {
  const update = (name, value) => {
    onChange({
      ...filters,
      [name]: value,
    });
  };

  return (
    <div
      className="rounded-2xl border border-border
        bg-soft-white p-4 shadow-soft md:p-5"
    >
      <div
        className="flex flex-col gap-3
          md:flex-row md:items-center"
      >
        {/* Search */}
        <div className="relative flex-1">
          <Search
            size={19}
            className="pointer-events-none absolute
              left-4 top-1/2 -translate-y-1/2
              text-coffee-light"
          />

          <input
            type="search"
            aria-label="Search menu products"
            value={filters.search}
            onChange={(event) =>
              update("search", event.target.value)
            }
            placeholder="Find your favourite..."
            className="input-field pl-12 pr-12"
          />

          {filters.search && (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => update("search", "")}
              className="absolute right-4 top-1/2
                -translate-y-1/2 text-muted
                hover:text-espresso"
            >
              <X size={17} />
            </button>
          )}
        </div>

        {/* Sort */}
        <div className="relative md:w-60">
          <ArrowDownUp
            size={17}
            className="pointer-events-none absolute
              left-4 top-1/2 -translate-y-1/2
              text-coffee"
          />

          <select
            aria-label="Sort menu products"
            value={filters.sort}
            onChange={(event) =>
              update("sort", event.target.value)
            }
            className="input-field pl-11"
          >
            <option value="recommended">
              Recommended
            </option>

            <option value="price-low">
              Price: Low to High
            </option>

            <option value="price-high">
              Price: High to Low
            </option>

            <option value="name-asc">
              Name: A to Z
            </option>

            <option value="name-desc">
              Name: Z to A
            </option>
          </select>
        </div>
      </div>

      <div
        className="mt-4 flex flex-wrap items-center
          gap-x-5 gap-y-3 border-t border-border pt-4"
      >
        <div
          className="flex items-center gap-2
            text-xs font-semibold text-coffee"
        >
          <SlidersHorizontal size={16} />
          Filters
        </div>

        {[
          ["availableOnly", "Available only"],
          ["featuredOnly", "Featured"],
          ["customizableOnly", "Customizable"],
        ].map(([name, label]) => (
          <label
            key={name}
            className="flex cursor-pointer
              items-center gap-2 text-xs text-muted"
          >
            <input
              type="checkbox"
              checked={filters[name]}
              onChange={(event) =>
                update(name, event.target.checked)
              }
              className="h-4 w-4 rounded accent-coffee"
            />

            {label}
          </label>
        ))}

        <button
          type="button"
          onClick={onReset}
          className="ml-auto text-xs font-medium
            text-coffee underline-offset-4
            hover:underline"
        >
          Reset filters
        </button>
      </div>
    </div>
  );
}
