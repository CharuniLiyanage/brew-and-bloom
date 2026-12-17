
import { useState } from "react";

import {
  Coffee,
  CupSoda,
  Croissant,
  CakeSlice,
  Leaf,
  LayoutGrid,
} from "lucide-react";

const categoryIcons = {
  "hot-coffee": Coffee,
  "cold-beverages": CupSoda,
  bakery: Croissant,
  desserts: CakeSlice,
  "tea-infusions": Leaf,
  "tea-and-infusions": Leaf,
};

function CategoryImage({ category, selected }) {
  const [failed, setFailed] = useState(false);

  const Icon =
    categoryIcons[category.slug] || Coffee;

  return (
    <div
      className={`flex h-14 w-14 shrink-0
        items-center justify-center overflow-hidden
        rounded-2xl transition sm:h-16 sm:w-16 ${
          selected
            ? "bg-white/15 text-caramel"
            : "bg-cream text-coffee"
        }`}
    >
      {category.imageUrl && !failed ? (
        <img
          src={category.imageUrl}
          alt=""
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="h-full w-full object-cover"
        />
      ) : (
        <Icon size={25} strokeWidth={1.6} />
      )}
    </div>
  );
}

export default function MenuCategoryBar({
  categories = [],
  selectedCategory = "",
  onSelect,
  loading = false,
}) {
  if (loading) {
    return (
      <div className="flex gap-3 overflow-hidden">
        {Array.from({ length: 5 }).map((_, index) => (
          <div
            key={index}
            className="h-24 min-w-36 animate-pulse
              rounded-2xl bg-cream"
          />
        ))}
      </div>
    );
  }

  return (
    <div
      className="flex gap-3 overflow-x-auto
        pb-3 md:flex-wrap md:justify-center"
      aria-label="Menu categories"
    >
      <button
        type="button"
        aria-pressed={selectedCategory === ""}
        onClick={() => onSelect("")}
        className={`flex min-w-max items-center gap-3
          rounded-2xl border p-3 pr-5 text-left
          transition-all duration-300 ${
            selectedCategory === ""
              ? "border-espresso bg-espresso text-white shadow-card"
              : "border-border bg-soft-white text-espresso hover:border-caramel"
          }`}
      >
        <div
          className={`flex h-14 w-14 items-center
            justify-center rounded-2xl sm:h-16 sm:w-16 ${
              selectedCategory === ""
                ? "bg-white/15 text-caramel"
                : "bg-cream text-coffee"
            }`}
        >
          <LayoutGrid size={25} strokeWidth={1.6} />
        </div>

        <div>
          <p className="text-xs font-semibold">
            All Menu
          </p>

          <p className="mt-1 text-[10px] opacity-60">
            Explore everything
          </p>
        </div>
      </button>

      {categories.map((category) => {
        const selected =
          selectedCategory === category.slug;

        return (
          <button
            key={category.id}
            type="button"
            aria-pressed={selected}
            onClick={() => onSelect(category.slug)}
            className={`flex min-w-max items-center
              gap-3 rounded-2xl border p-3 pr-5
              text-left transition-all duration-300 ${
                selected
                  ? "border-espresso bg-espresso text-white shadow-card"
                  : "border-border bg-soft-white text-espresso hover:border-caramel"
              }`}
          >
            <CategoryImage
              key={`${category.id}-${category.imageUrl}`}
              category={category}
              selected={selected}
            />

            <p className="text-xs font-semibold">
              {category.name}
            </p>
          </button>
        );
      })}
    </div>
  );
}
