import {
  AlertCircle,
  ArrowRight,
  Coffee,
  ReceiptText,
  ShieldCheck,
  ShoppingBag,
} from "lucide-react";

import { Link } from "react-router-dom";

import { formatCartPrice } from "../../utils/cartUtils";

export default function CartOrderSummary({
  cart,
  selectedItems = [],
  disabled = false,
  checkoutImplemented = false,
  onCheckout,
}) {
  const selectedItemCount = selectedItems.length;

  const selectedQuantity = selectedItems.reduce(
    (total, item) => total + item.quantity,
    0
  );

  // Use integer cents to avoid floating-point
  // rounding errors when adding prices.

  const selectedTotalInCents = selectedItems.reduce(
    (total, item) =>
      total + Math.round(Number(item.totalPrice) * 100),
    0
  );

  const selectedTotal = selectedTotalInCents / 100;

  const unselectedItemCount =
    cart.itemCount - selectedItemCount;

  const hasInvalidItems =
    cart.invalidItemCount > 0;

  const canCheckout =
    selectedItemCount > 0 &&
    selectedItems.every((item) => item.valid === true) &&
    !disabled &&
    checkoutImplemented &&
    typeof onCheckout === "function";

  function handleCheckout() {
    if (!canCheckout) return;

    onCheckout(
      selectedItems.map((item) => item.id)
    );
  }

  return (
    <aside className="space-y-4 lg:sticky lg:top-28">

      <section className="overflow-hidden rounded-3xl border border-border bg-soft-white shadow-soft">

        {/* Header */}

        <div className="flex items-center gap-3 border-b border-border p-6">

          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-cream text-coffee">
            <ReceiptText size={23} />
          </div>

          <div>
            <h2 className="text-lg font-semibold text-espresso">
              Order Summary
            </h2>

            <p className="mt-1 text-xs text-muted">
              Your little moments of happiness.
            </p>
          </div>

        </div>

        <div className="space-y-5 p-6">

          {/* Cart Summary */}

          <div className="space-y-4">

            <div className="flex justify-between gap-4 text-sm">
              <span className="text-muted">
                Cart items
              </span>

              <span className="font-medium text-espresso">
                {cart.itemCount}
              </span>
            </div>

            <div className="flex justify-between gap-4 text-sm">
              <span className="text-muted">
                Cart subtotal
              </span>

              <span className="font-medium text-espresso">
                {formatCartPrice(cart.subtotal)}
              </span>
            </div>

          </div>

          {/* Selected Items Summary */}

          <div className="space-y-4 border-t border-border pt-5">

            <div className="flex justify-between gap-4 text-sm">
              <span className="text-muted">
                Selected items
              </span>

              <span className="font-semibold text-coffee">
                {selectedItemCount}
              </span>
            </div>

            <div className="flex justify-between gap-4 text-sm">
              <span className="text-muted">
                Selected quantity
              </span>

              <span className="font-medium text-espresso">
                {selectedQuantity}
              </span>
            </div>

            <div className="flex justify-between gap-4 text-sm">
              <span className="text-muted">
                Unselected items
              </span>

              <span className="font-medium text-espresso">
                {unselectedItemCount}
              </span>
            </div>

          </div>

          {/* Unavailable Items */}

          {hasInvalidItems && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-xl border border-danger/20 bg-danger/5 p-4"
            >
              <AlertCircle
                size={18}
                className="shrink-0 text-danger"
              />

              <div>
                <p className="text-xs font-semibold text-danger">
                  {cart.invalidItemCount} item(s) need attention
                </p>

                <p className="mt-1 text-xs leading-relaxed text-muted">
                  Unavailable items cannot be selected.
                  Edit or remove them to resolve the issue.
                </p>
              </div>
            </div>
          )}

          {/* Selected Items Total */}

          <div
            aria-live="polite"
            className="rounded-2xl bg-gradient-to-br from-espresso to-coffee-dark p-5 text-soft-white"
          >
            <p className="text-xs font-medium uppercase tracking-widest text-caramel">
              Selected Items Total
            </p>

            <p className="mt-3 break-words text-2xl font-semibold tabular-nums md:text-3xl">
              {formatCartPrice(selectedTotal)}
            </p>

            <p className="mt-2 text-xs text-cream/60">
              {selectedQuantity} selected{" "}
              {selectedQuantity === 1 ? "item" : "items"}
              {" · LKR"}
            </p>
          </div>

          {/* Selection Notice */}

          {selectedItemCount === 0 ? (
            <div className="rounded-xl bg-caramel/10 p-3">
              <p className="text-center text-xs font-medium text-coffee">
                Please select at least one available item.
              </p>
            </div>
          ) : (
            unselectedItemCount > 0 && (
              <p className="text-xs leading-relaxed text-muted">
                Unselected items will remain in your cart
                when selected-item checkout is available.
              </p>
            )
          )}

          {/* Checkout */}

          <button
            type="button"
            disabled={!canCheckout}
            onClick={handleCheckout}
            className="btn-primary w-full disabled:cursor-not-allowed"
          >
            <ShoppingBag size={18} />

            Proceed to Checkout ({selectedItemCount})

            <ArrowRight size={16} />
          </button>

          {!checkoutImplemented && (
            <p className="text-center text-xs leading-relaxed text-muted">
              Checkout will be available once order
              processing is enabled.
            </p>
          )}

          <div className="flex items-center justify-center gap-2 text-xs text-success">
            <ShieldCheck size={17} />
            Secure customer cart
          </div>

        </div>

      </section>

      {/* Continue Shopping */}

      <section className="rounded-2xl border border-caramel/20 bg-caramel/10 p-5">

        <div className="flex items-start gap-3">

          <Coffee
            size={25}
            className="shrink-0 text-coffee"
          />

          <div>
            <h3 className="text-sm font-semibold text-espresso">
              A little more happiness?
            </h3>

            <p className="mt-2 text-xs leading-relaxed text-muted">
              Discover more handcrafted drinks and
              delicious treats from our menu.
            </p>

            <Link
              to="/menu"
              className="mt-3 inline-flex items-center gap-2 text-xs font-semibold text-coffee hover:underline"
            >
              Explore Our Menu
              <ArrowRight size={14} />
            </Link>
          </div>

        </div>

      </section>

    </aside>
  );
}