import { useState } from "react";

import {
  AlertCircle,
  Coffee,
  LoaderCircle,
  Minus,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react";

import {
  formatCartPrice,
  groupCartCustomizations,
} from "../../utils/cartUtils";

function ProductImage({ item }) {
  const [failed, setFailed] = useState(false);

  if (!item.productImageUrl || failed) {
    return (
      <div className="flex h-28 w-full items-center justify-center rounded-2xl bg-cream text-coffee sm:h-32 sm:w-32">
        <Coffee size={40} strokeWidth={1.5} />
      </div>
    );
  }

  return (
    <img
      src={item.productImageUrl}
      alt={item.productName}
      onError={() => setFailed(true)}
      className="h-44 w-full rounded-2xl object-cover sm:h-32 sm:w-32"
    />
  );
}

export default function CartItemCard({
  item,
  selected = false,
  disabled = false,
  isUpdating = false,
  onSelectionChange,
  onQuantityChange,
  onEdit,
  onRemove,
}) {
  const groupedOptions = groupCartCustomizations(
    item.selectedCustomizations || []
  );

  const isValid = item.valid === true;

  return (
    <article
      className={`rounded-3xl border bg-soft-white p-4 shadow-soft transition md:p-6 ${
        !isValid
          ? "border-danger/30"
          : selected
            ? "border-coffee/60 ring-1 ring-coffee/10"
            : "border-border"
      }`}
    >
      <div className="flex items-start gap-3 md:gap-4">

        {/* Item Selection */}

        <div className="shrink-0 pt-1">
          <input
            type="checkbox"
            checked={selected && isValid}
            disabled={disabled || !isValid}
            onChange={(event) =>
              onSelectionChange(
                item.id,
                event.target.checked
              )
            }
            aria-label={`Select ${item.productName}`}
            className="h-5 w-5 cursor-pointer rounded border-border accent-coffee disabled:cursor-not-allowed disabled:opacity-40"
          />
        </div>

        <div className="flex min-w-0 flex-1 flex-col gap-5 sm:flex-row">

          {/* Product Image */}

          <div className="shrink-0">
            <ProductImage
              key={item.productImageUrl}
              item={item}
            />
          </div>

          {/* Product Information */}

          <div className="min-w-0 flex-1">

            <div className="flex flex-wrap items-start justify-between gap-3">

              <div>
                <h3 className="text-lg font-semibold text-espresso">
                  {item.productName}
                </h3>

                <p className="mt-1 text-xs text-muted">
                  {item.sizeName || "Standard serving"}
                </p>
              </div>

              <span
                className={`rounded-full px-3 py-1 text-[10px] font-semibold ${
                  isValid
                    ? "bg-sage/20 text-success"
                    : "bg-danger/10 text-danger"
                }`}
              >
                {isValid
                  ? "Available"
                  : "Needs Attention"}
              </span>

            </div>

            {/* Customizations */}

            {Object.entries(groupedOptions).length > 0 && (
              <div className="mt-4 space-y-2">

                {Object.entries(groupedOptions).map(
                  ([groupName, options]) => (
                    <div
                      key={groupName}
                      className="flex flex-wrap items-start gap-x-2 gap-y-1 text-xs"
                    >
                      <span className="font-medium text-coffee">
                        {groupName}:
                      </span>

                      <span className="text-muted">
                        {options
                          .map((option) => option.optionName)
                          .join(", ")}
                      </span>
                    </div>
                  )
                )}

              </div>
            )}

            {/* Special Instructions */}

            {item.specialInstructions && (
              <div className="mt-4 rounded-xl bg-cream/70 p-3">

                <p className="text-[10px] font-semibold uppercase tracking-wider text-coffee">
                  Special Instructions
                </p>

                <p className="mt-1 break-words text-xs italic leading-relaxed text-muted">
                  {item.specialInstructions}
                </p>

              </div>
            )}

            {/* Invalid Item Warning */}

            {!isValid && (
              <div
                role="alert"
                className="mt-4 flex items-start gap-2 rounded-xl bg-danger/5 p-3 text-xs leading-relaxed text-danger"
              >
                <AlertCircle
                  size={17}
                  className="mt-0.5 shrink-0"
                />

                <div>
                  <p>
                    {item.validationMessage ||
                      "This item is currently unavailable."}
                  </p>

                  <p className="mt-1 font-medium">
                    Edit or remove this item before selecting it.
                  </p>
                </div>
              </div>
            )}

            {/* Unit Price */}

            <p className="mt-4 text-xs text-muted">
              Unit price:{" "}
              <span className="font-semibold text-coffee">
                {formatCartPrice(item.unitPrice)}
              </span>
            </p>

            {/* Quantity and Actions */}

            <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-4">

              <div className="flex flex-wrap items-center gap-3">

                <div className="flex items-center rounded-full border border-border bg-cream/40">

                  <button
                    type="button"
                    aria-label={`Decrease ${item.productName} quantity`}
                    disabled={
                      disabled ||
                      !isValid ||
                      item.quantity <= 1
                    }
                    onClick={() =>
                      onQuantityChange(
                        item.id,
                        item.quantity - 1
                      )
                    }
                    className="flex h-10 w-10 items-center justify-center rounded-full text-coffee transition hover:bg-cream disabled:cursor-not-allowed disabled:opacity-30"
                  >
                    <Minus size={15} />
                  </button>

                  <span className="min-w-8 text-center text-sm font-semibold tabular-nums text-espresso">
                    {isUpdating ? (
                      <LoaderCircle
                        size={15}
                        className="mx-auto animate-spin"
                      />
                    ) : (
                      item.quantity
                    )}
                  </span>

                  <button
                    type="button"
                    aria-label={`Increase ${item.productName} quantity`}
                    disabled={
                      disabled ||
                      !isValid ||
                      item.quantity >= 20
                    }
                    onClick={() =>
                      onQuantityChange(
                        item.id,
                        item.quantity + 1
                      )
                    }
                    className="flex h-10 w-10 items-center justify-center rounded-full text-coffee transition hover:bg-cream disabled:cursor-not-allowed disabled:opacity-30"
                  >
                    <Plus size={15} />
                  </button>

                </div>

                <button
                  type="button"
                  disabled={disabled}
                  onClick={() => onEdit(item)}
                  className="flex items-center gap-1.5 text-xs font-medium text-coffee hover:underline disabled:opacity-40"
                >
                  <Pencil size={14} />
                  Edit
                </button>

                <button
                  type="button"
                  aria-label={`Remove ${item.productName}`}
                  disabled={disabled}
                  onClick={() => onRemove(item)}
                  className="rounded-full p-2 text-danger transition hover:bg-danger/10 disabled:opacity-40"
                >
                  <Trash2 size={17} />
                </button>

              </div>

              <div className="text-right">

                <p className="text-[10px] uppercase tracking-wider text-muted">
                  Item Total
                </p>

                <p className="mt-1 text-lg font-semibold tabular-nums text-coffee">
                  {formatCartPrice(item.totalPrice)}
                </p>

              </div>

            </div>

          </div>

        </div>

      </div>
    </article>
  );
}