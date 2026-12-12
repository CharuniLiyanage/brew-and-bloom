import {
  AlertCircle,
  CheckCircle2,
  LoaderCircle,
  ReceiptText,
  RefreshCw,
  ShoppingBag,
} from "lucide-react";

function formatPrice(value) {
  if (
    value == null ||
    !Number.isFinite(Number(value))
  ) {
    return "—";
  }

  return `Rs. ${Number(value).toLocaleString("en-LK", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function PriceRow({
  label,
  value,
  strong = false,
}) {
  return (
    <div className="flex items-start justify-between gap-4">

      <span className={`text-xs leading-relaxed ${
        strong
          ? "font-semibold text-espresso"
          : "text-muted"
      }`}>
        {label}
      </span>

      <span className={`shrink-0 text-right text-xs tabular-nums ${
        strong
          ? "font-semibold text-espresso"
          : "font-medium text-coffee"
      }`}>
        {value}
      </span>

    </div>
  );
}

export default function CoffeePriceSummary({
  product,
  selectedSize,
  selectedOptions = [],
  quantity = 1,

  price,
  isCalculating = false,
  priceError = "",
  isPriceReady = false,

  isConfigurationValid = false,
  validationErrors = [],
  onRetry,

  onAddToCart,
  isAddingToCart = false,
  cartDisabled = false,
  addToCartLabel = "Add to Cart",
}) {
  const canAddToCart =
    isConfigurationValid &&
    isPriceReady &&
    !isCalculating &&
    !isAddingToCart &&
    !cartDisabled &&
    typeof onAddToCart === "function";

  const displayOptions =
    isPriceReady && price
      ? (price.selectedCustomizations || []).map(
          (option) => ({
            id: option.optionId,
            name: option.optionName,
            groupName: option.groupName,
            additionalPrice: option.additionalPrice,
          })
        )
      : selectedOptions;

  return (
    <section className="overflow-hidden rounded-3xl border border-border bg-soft-white shadow-soft">

      <div className="flex items-center gap-3 border-b border-border p-5 md:p-6">

        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-cream text-coffee">
          <ReceiptText size={22} />
        </div>

        <div>

          <h2 className="text-lg font-semibold text-espresso">
            Your Creation
          </h2>

          <p className="mt-1 text-xs text-muted">
            Every little detail, perfectly priced.
          </p>

        </div>

      </div>

      <div className="space-y-5 p-5 md:p-6">

        {product && (

          <div className="flex items-center gap-3">

            {product.imageUrl && (

              <img
                key={product.imageUrl}
                src={product.imageUrl}
                alt={product.name}
                className="h-14 w-14 shrink-0 rounded-xl object-cover"
                onError={(event) => {
                  event.currentTarget.style.display = "none";
                }}
              />

            )}

            <div className="min-w-0 flex-1">

              <h3 className="text-sm font-semibold text-espresso">
                {product.name}
              </h3>

              <p className="mt-1 text-xs text-muted">

                {selectedSize?.name || "Standard serving"}

                {selectedSize?.volumeMl
                  ? ` · ${selectedSize.volumeMl} ml`
                  : ""}

              </p>

            </div>

            <span className="rounded-full bg-cream px-3 py-1.5 text-xs font-semibold text-coffee">
              × {quantity}
            </span>

          </div>

        )}

        {!isConfigurationValid &&
          product &&
          validationErrors.length > 0 && (

            <div
              role="alert"
              className="space-y-2 rounded-xl border border-danger/20 bg-danger/5 p-4"
            >

              {validationErrors.map((error) => (

                <div
                  key={error}
                  className="flex items-start gap-2 text-xs leading-relaxed text-danger"
                >

                  <AlertCircle
                    size={15}
                    className="mt-0.5 shrink-0"
                  />

                  <span>{error}</span>

                </div>

              ))}

            </div>

          )}

        {priceError && (

          <div
            role="alert"
            className="rounded-xl border border-danger/20 bg-danger/5 p-4"
          >

            <div className="flex items-start gap-2 text-xs leading-relaxed text-danger">

              <AlertCircle
                size={16}
                className="shrink-0"
              />

              <span>{priceError}</span>

            </div>

            <button
              type="button"
              onClick={onRetry}
              className="mt-3 inline-flex items-center gap-2 text-xs font-semibold text-coffee hover:underline"
            >

              <RefreshCw size={14} />

              Try Again

            </button>

          </div>

        )}

        {product && (

          <div className="space-y-4 border-t border-border pt-5">

            <h3 className="text-xs font-semibold uppercase tracking-widest text-coffee">
              Price Breakdown
            </h3>

            <PriceRow
              label={
                selectedSize
                  ? `${selectedSize.name} ${product.name}`
                  : product.name
              }
              value={
                isPriceReady
                  ? formatPrice(price?.basePrice)
                  : "—"
              }
            />

            {displayOptions.map((option) => (

              <div
                key={option.id}
                className="flex items-start justify-between gap-3"
              >

                <div>

                  <p className="text-xs font-medium text-espresso">
                    {option.name}
                  </p>

                  <p className="mt-0.5 text-[10px] text-muted">
                    {option.groupName}
                  </p>

                </div>

                <span className="shrink-0 text-xs font-medium text-coffee">

                  {!isPriceReady
                    ? "—"
                    : Number(option.additionalPrice) === 0
                      ? "Included"
                      : `+ ${formatPrice(
                          option.additionalPrice
                        )}`}

                </span>

              </div>

            ))}

            <div className="space-y-3 border-t border-border pt-4">

              <PriceRow
                label="Customization total"
                value={
                  isPriceReady
                    ? formatPrice(
                        price?.customizationTotal
                      )
                    : "—"
                }
              />

              <PriceRow
                label="Unit price"
                value={
                  isPriceReady
                    ? formatPrice(price?.unitPrice)
                    : "—"
                }
                strong
              />

              <PriceRow
                label="Quantity"
                value={`× ${quantity}`}
              />

            </div>

          </div>

        )}

        <div
          aria-live="polite"
          aria-busy={isCalculating}
          className="rounded-2xl bg-gradient-to-br from-espresso to-coffee-dark p-5 text-soft-white"
        >

          <p className="text-xs font-medium uppercase tracking-widest text-caramel">
            Total Price
          </p>

          {isCalculating ? (

            <div className="mt-3 flex items-center gap-3">

              <LoaderCircle
                size={23}
                className="animate-spin text-caramel"
              />

              <span className="text-sm text-cream/80">
                Calculating price...
              </span>

            </div>

          ) : isPriceReady ? (

            <>

              <p className="mt-2 break-words text-2xl font-semibold tabular-nums md:text-3xl">
                {formatPrice(price?.totalPrice)}
              </p>

              <p className="mt-2 text-xs text-cream/60">
                {quantity} {quantity === 1 ? "drink" : "drinks"} · LKR
              </p>

            </>

          ) : (

            <>

              <p className="mt-2 text-3xl font-semibold">
                LKR —
              </p>

              <p className="mt-2 text-xs text-cream/60">

                {priceError
                  ? "Price currently unavailable"
                  : "Complete your customization"}

              </p>

            </>

          )}

        </div>

        {isPriceReady && (

          <div className="flex items-center gap-2 text-xs font-medium text-success">

            <CheckCircle2 size={16} />

            Price calculated successfully

          </div>

        )}

        <button
          type="button"
          disabled={!canAddToCart}
          onClick={onAddToCart}
          className="btn-primary w-full disabled:cursor-not-allowed"
        >

          {isAddingToCart ? (

            <LoaderCircle
              size={18}
              className="animate-spin"
            />

          ) : (

            <ShoppingBag size={18} />

          )}

          {isAddingToCart
            ? "Adding to Cart..."
            : addToCartLabel}

        </button>

        <p className="text-center text-[10px] leading-relaxed text-muted">

          Prices are calculated using the current menu.
          Final availability and pricing are verified
          when placing your order.

        </p>

      </div>

    </section>
  );
}