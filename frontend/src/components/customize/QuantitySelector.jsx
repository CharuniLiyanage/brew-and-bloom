import { Minus, Plus } from "lucide-react";

export default function QuantitySelector({
  quantity = 1,
  onChange,
  disabled = false,
}) {
  const minimum = 1;
  const maximum = 20;

  return (
    <div className="inline-flex max-w-full items-center gap-2 sm:gap-4 rounded-full border border-border bg-soft-white p-1.5">

      <button
        type="button"
        aria-label="Decrease quantity"
        disabled={disabled || quantity <= minimum}
        onClick={() => onChange(quantity - 1)}
        className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-cream text-coffee transition hover:bg-coffee hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
      >
        <Minus size={16} />
      </button>

      <span
        aria-live="polite"
        className="min-w-6 text-center text-sm font-semibold text-espresso"
      >
        {quantity}
      </span>

      <button
        type="button"
        aria-label="Increase quantity"
        disabled={disabled || quantity >= maximum}
        onClick={() => onChange(quantity + 1)}
        className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-espresso text-soft-white transition hover:bg-coffee disabled:cursor-not-allowed disabled:opacity-40"
      >
        <Plus size={16} />
      </button>

    </div>
  );
}