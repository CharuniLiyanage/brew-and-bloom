import { useState } from "react";
import { Star } from "lucide-react";

const labels = [
  "Very poor",
  "Poor",
  "Average",
  "Very good",
  "Excellent",
];

export default function StarRating({
  label,
  value = 0,
  onChange,
  disabled = false,
  icon: Icon,
}) {
  const [hovered, setHovered] = useState(0);

  const activeRating = hovered || value;

  return (
    <div className="rounded-3xl border border-[#E8DCCE] bg-[#F5EFE6] p-5 text-center">
      {Icon && (
        <Icon
          size={30}
          className="mx-auto mb-3 text-[#6F4E37]"
        />
      )}

      <h3 className="font-semibold text-[#2D1B14]">
        {label}
      </h3>

      <div
        role="group"
        aria-label={label}
        className="mt-4 flex flex-wrap justify-center gap-1"
        onMouseLeave={() => setHovered(0)}
      >
        {[1, 2, 3, 4, 5].map((rating) => (
          <button
            key={rating}
            type="button"
            disabled={disabled}
            aria-label={`${label}: ${rating} stars`}
            aria-pressed={value === rating}
            onMouseEnter={() => {
              if (!disabled) setHovered(rating);
            }}
            onClick={() => {
              if (!disabled) {
                onChange(rating);
                setHovered(0);
              }
            }}
            className="flex h-11 w-11 items-center justify-center rounded-xl transition hover:scale-110 focus-visible:outline-2 focus-visible:outline-[#6F4E37] disabled:cursor-not-allowed"
          >
            <Star
              size={30}
              strokeWidth={1.6}
              className={
                rating <= activeRating
                  ? "fill-[#C68E58] text-[#C68E58]"
                  : "fill-transparent text-[#BDAA98]"
              }
            />
          </button>
        ))}
      </div>

      <p className="mt-3 min-h-6 text-sm font-medium text-[#6F4E37]">
        {activeRating
          ? labels[activeRating - 1]
          : "Tap a star to rate"}
      </p>
    </div>
  );
}