import { MessageSquareText } from "lucide-react";

export default function SpecialInstructions({
  value = "",
  onChange,
  disabled = false,
}) {
  return (
    <div className="w-full min-w-0 rounded-2xl border border-border bg-soft-white p-3 sm:p-5">

      <div className="mb-4 flex items-center gap-3">

        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-cream text-coffee">
          <MessageSquareText size={19} />
        </div>

        <div>
          <label
            htmlFor="coffee-special-instructions"
            className="text-sm font-semibold text-espresso"
          >
            Special Instructions
          </label>

          <p className="mt-1 text-xs text-muted">
            Anything else we should know?
          </p>
        </div>

      </div>

      <textarea
        id="coffee-special-instructions"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        disabled={disabled}
        maxLength={500}
        rows={3}
        placeholder="e.g. Extra hot, less foam, or no whipped cream..."
        className="input-field w-full min-w-0 max-w-full resize-none disabled:opacity-50"
      />

      <div className="mt-2 flex justify-end text-xs text-muted">
        {value.length}/500
      </div>

    </div>
  );
}