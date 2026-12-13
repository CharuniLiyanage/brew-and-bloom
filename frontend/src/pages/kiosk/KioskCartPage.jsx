import useKioskOrderStore from "../../store/kioskOrderStore";
import OrderConfirmationModal from "../../components/kiosk/OrderConfirmationModal";

import KioskErrorNotification from "../../components/kiosk/KioskErrorNotification";
import KioskScrollToTop from "../../components/kiosk/KioskScrollToTop";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
  ArrowLeft,
  Coffee,
  ShoppingBag,
  Trash2,
  Pencil,
  Minus,
  Plus,
  RefreshCw,
  Loader2,
  AlertCircle,
  CheckCircle2,
  ReceiptText,
  Users,
  Armchair,
  X,
} from "lucide-react";

import CartEditModal from "../../components/cart/CartEditModal";
import CartConfirmDialog from "../../components/cart/CartConfirmDialog";

import useKioskCartStore from "../../store/kioskCartStore";
import useTableSessionStore from "../../store/tableSessionStore";

function formatPrice(value) {
  if (value == null || !Number.isFinite(Number(value))) {
    return "—";
  }

  return `LKR ${Number(value).toLocaleString("en-LK", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function CartProductImage({ item }) {
  const [failed, setFailed] = useState(false);

  if (!item.productImageUrl || failed) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-[#E7D8C8]">
        <Coffee
          size={40}
          strokeWidth={1.4}
          className="text-[#A67B5B]"
        />
      </div>
    );
  }

  return (
    <img
      src={item.productImageUrl}
      alt={item.productName}
      onError={() => setFailed(true)}
      className="h-full w-full object-cover"
    />
  );
}

function KioskCartItem({
  item,
  disabled,
  isUpdating,
  onQuantityChange,
  onEdit,
  onRemove,
  selected,
  onToggle,
}) {
  const valid = item.valid === true;

  return (
    <article
      className={`rounded-[26px] border bg-[#FFFCF8] p-5 shadow-sm ${
        valid
          ? "border-[#6F4E37]/10"
          : "border-red-200"
      }`}
    >

      <div className="flex flex-col gap-5 sm:flex-row">

        <label className="flex min-h-12 shrink-0 cursor-pointer items-center gap-2">
  <input
    type="checkbox"
    checked={selected}
    disabled={disabled || !valid}
    onChange={() => onToggle(item.id)}
    aria-label={`Select ${item.productName}`}
    className="h-6 w-6 accent-[#6F4E37]"
  />
</label>

{/* Product image */}

        <div className="h-36 w-full shrink-0 overflow-hidden rounded-2xl sm:h-32 sm:w-32">

          <CartProductImage
            key={item.productImageUrl}
            item={item}
          />

        </div>

        {/* Product details */}

        <div className="min-w-0 flex-1">

          <div className="flex flex-wrap items-start justify-between gap-3">

            <div>

              <h3 className="text-lg font-semibold text-[#2D1B14]">
                {item.productName}
              </h3>

              {item.sizeName && (
                <span className="mt-2 inline-block rounded-full bg-[#E7D8C8]/60 px-3 py-1 text-xs font-medium text-[#6F4E37]">
                  {item.sizeName}
                </span>
              )}

            </div>

            <div className="text-right">

              <p className="text-lg font-semibold text-[#6F4E37]">
                {valid
                  ? formatPrice(item.totalPrice)
                  : "Unavailable"}
              </p>

              {valid && (
                <p className="mt-1 text-xs text-[#A67B5B]">
                  {formatPrice(item.unitPrice)} each
                </p>
              )}

            </div>

          </div>

          {/* Customizations */}

          {item.selectedCustomizations?.length > 0 && (

            <div className="mt-4 space-y-2">

              {item.selectedCustomizations.map(
                (option) => (

                  <div
                    key={option.optionId}
                    className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#6F4E37]"
                  >

                    <span>

                      <span className="font-medium">
                        {option.groupName}:
                      </span>

                      {" "}

                      {option.optionName}

                    </span>

                    {Number(option.additionalPrice) > 0 && (
                      <span>
                        + {formatPrice(option.additionalPrice)}
                      </span>
                    )}

                  </div>

                )
              )}

            </div>

          )}

          {/* Special instructions */}

          {item.specialInstructions && (

            <div className="mt-4 rounded-xl bg-[#F5EFE6] p-3">

              <p className="text-xs font-semibold text-[#6F4E37]">
                Special Instructions
              </p>

              <p className="mt-1 break-words text-xs leading-relaxed text-[#6F4E37]">
                {item.specialInstructions}
              </p>

            </div>

          )}

          {/* Invalid item warning */}

          {!valid && (

            <div className="mt-4 flex items-start gap-2 rounded-xl bg-red-50 p-3 text-xs text-red-700">

              <AlertCircle
                size={18}
                className="shrink-0"
              />

              <span>
                {item.validationMessage ||
                  "This item is no longer available. Please edit or remove it."}
              </span>

            </div>

          )}

        </div>

      </div>

      {/* Item controls */}

      <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-[#6F4E37]/10 pt-4">

        <div className="flex items-center gap-2">

          <button
            type="button"
            aria-label={`Decrease quantity of ${item.productName}`}
            disabled={
              disabled ||
              !valid ||
              item.quantity <= 1
            }
            onClick={() =>
              onQuantityChange(
                item.id,
                item.quantity - 1
              )
            }
            className="flex h-12 w-12 items-center justify-center rounded-xl border border-[#6F4E37]/15 text-[#6F4E37] transition hover:bg-[#F5EFE6] disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Minus size={19} />
          </button>

          <div className="flex min-w-10 items-center justify-center font-semibold text-[#2D1B14]">

            {isUpdating ? (
              <Loader2
                size={19}
                className="animate-spin text-[#C68E58]"
              />
            ) : (
              item.quantity
            )}

          </div>

          <button
            type="button"
            aria-label={`Increase quantity of ${item.productName}`}
            disabled={
              disabled ||
              !valid ||
              item.quantity >= 20
            }
            onClick={() =>
              onQuantityChange(
                item.id,
                item.quantity + 1
              )
            }
            className="flex h-12 w-12 items-center justify-center rounded-xl border border-[#6F4E37]/15 text-[#6F4E37] transition hover:bg-[#F5EFE6] disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Plus size={19} />
          </button>

        </div>

        <div className="flex items-center gap-2">

          <button
            type="button"
            disabled={disabled}
            onClick={() => onEdit(item)}
            className="flex min-h-12 items-center gap-2 rounded-xl bg-[#F5EFE6] px-4 py-2 text-sm font-medium text-[#6F4E37] hover:bg-[#E7D8C8] disabled:opacity-40"
          >
            <Pencil size={16} />
            Edit
          </button>

          <button
            type="button"
            disabled={disabled}
            onClick={() => onRemove(item)}
            className="flex min-h-12 items-center gap-2 rounded-xl bg-red-50 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-100 disabled:opacity-40"
          >
            <Trash2 size={17} />
            Remove
          </button>

        </div>

      </div>

    </article>
  );
}

export default function KioskCartPage() {
  const [orderConfirmationOpen, setOrderConfirmationOpen] =
    useState(false);

  const {
    isPlacing,
    pendingRequest,
    error: orderError,
    placeOrder,
    clearError: clearOrderError,
  } = useKioskOrderStore();

  async function handlePlaceOrder() {
    const result = await placeOrder(selectedCartItemIds);

    if (result.success) {
      setOrderConfirmationOpen(false);
    }
  }


  const session = useTableSessionStore(
    (state) => state.session
  );

  const cart = useKioskCartStore(
    (state) => state.cart
  );

  const isLoading = useKioskCartStore(
    (state) => state.isLoading
  );

  const isMutating = useKioskCartStore(
    (state) => state.isMutating
  );

  const activeItemId = useKioskCartStore(
    (state) => state.activeItemId
  );

  const mutationType = useKioskCartStore(
    (state) => state.mutationType
  );

  const hasLoaded = useKioskCartStore(
    (state) => state.hasLoaded
  );

  const needsRefresh = useKioskCartStore(
    (state) => state.needsRefresh
  );

  const error = useKioskCartStore(
    (state) => state.error
  );

  const successMessage = useKioskCartStore(
    (state) => state.successMessage
  );

  const refreshCart = useKioskCartStore(
    (state) => state.refreshCart
  );

  const updateQuantity = useKioskCartStore(
    (state) => state.updateQuantity
  );

  const updateItem = useKioskCartStore(
    (state) => state.updateItem
  );

  const removeItem = useKioskCartStore(
    (state) => state.removeItem
  );

  const clearCart = useKioskCartStore(
    (state) => state.clearCart
  );

  const clearMessages = useKioskCartStore(
    (state) => state.clearMessages
  );

  const [editingItem, setEditingItem] =
    useState(null);

  const [confirmation, setConfirmation] =
    useState(null);

  const [confirmationError, setConfirmationError] =
    useState("");

  const items = cart?.items || [];

  const [excludedIds, setExcludedIds] = useState([]);

  const validItems = items.filter(
    (item) => item.valid === true
  );

  const selectedItems = validItems.filter(
    (item) => !excludedIds.includes(item.id)
  );

  const selectedCartItemIds = selectedItems.map(
    (item) => item.id
  );

  const selectedQuantity = selectedItems.reduce(
    (sum, item) => sum + item.quantity, 0
  );

  const selectedSubtotal = selectedItems.reduce(
    (sum, item) =>
      sum + Math.round(Number(item.totalPrice) * 100),
    0
  ) / 100;

  const allSelected =
    validItems.length > 0 &&
    selectedItems.length === validItems.length;

  function toggleItem(id) {
    setExcludedIds((previous) =>
      previous.includes(id)
        ? previous.filter((value) => value !== id)
        : [...previous, id]
    );
  }

  function toggleAll() {
    setExcludedIds(
      allSelected
        ? validItems.map((item) => item.id)
        : []
    );
  }

  useEffect(() => {
    setExcludedIds([]);
    setOrderConfirmationOpen(false);
  }, [session?.id]);

  const controlsDisabled =
    isPlacing ||
    Boolean(pendingRequest) ||
    !hasLoaded ||
    isLoading ||
    isMutating ||
    needsRefresh ||
    session?.status !== "ACTIVE";

  // Refresh the cart when entering this page.

  useEffect(() => {

    if (session?.id && session.status === "ACTIVE") {
      refreshCart();
    }

  }, [
    session?.id,
    session?.status,
    refreshCart,
  ]);

  // Reset dialogs when the table session changes.

  useEffect(() => {

    setEditingItem(null);
    setConfirmation(null);
    setConfirmationError("");

  }, [session?.id]);

  async function handleQuantityChange(
    itemId,
    quantity
  ) {

    if (
      controlsDisabled ||
      !Number.isInteger(quantity) ||
      quantity < 1 ||
      quantity > 20
    ) {
      return;
    }

    clearMessages();

    await updateQuantity(
      itemId,
      quantity
    );
  }

  function openEdit(item) {

    if (controlsDisabled) {
      return;
    }

    clearMessages();

    setEditingItem(item);
  }

  function closeEdit() {

    if (!useKioskCartStore.getState().isMutating) {
      setEditingItem(null);
    }
  }

  async function handleSaveEdit(itemIdOrPayload, updatedPayload) {

    const payload = updatedPayload ?? itemIdOrPayload;

    if (updatedPayload && itemIdOrPayload !== editingItem?.id) {
      return {
        success: false,
        message: "Invalid cart item.",
      };
    }

    if (!editingItem || controlsDisabled) {

      return {
        success: false,
        message: "The cart is not ready for updates.",
      };
    }

    const result = await updateItem(
      editingItem.id,
      payload
    );

    if (result.success) {
      setEditingItem(null);
    }

    return result;
  }

  function openRemoveConfirmation(item) {

    if (controlsDisabled) {
      return;
    }

    clearMessages();

    setConfirmationError("");

    setConfirmation({
      type: "REMOVE",
      itemId: item.id,
      title: "Remove this item?",
      message:
        `${item.productName} will be removed from your table cart.`,
      confirmLabel: "Remove Item",
    });
  }

  function openClearConfirmation() {

    if (
      controlsDisabled ||
      items.length === 0
    ) {
      return;
    }

    clearMessages();

    setConfirmationError("");

    setConfirmation({
      type: "CLEAR",
      title: "Clear your table cart?",
      message:
        "All items in your current table cart will be removed. This action cannot be undone.",
      confirmLabel: "Clear Cart",
    });
  }

  function closeConfirmation() {

    if (useKioskCartStore.getState().isMutating) {
      return;
    }

    setConfirmation(null);
    setConfirmationError("");
  }

  async function handleConfirmation() {

    if (!confirmation || controlsDisabled) {
      return;
    }

    setConfirmationError("");

    const result =
      confirmation.type === "CLEAR"
        ? await clearCart()
        : await removeItem(confirmation.itemId);

    if (result.success) {

      setConfirmation(null);

    } else if (result.needsRefresh) {

      // Close the dialog so the cart can be refreshed.

      setConfirmation(null);

    } else if (!result.cancelled) {

      setConfirmationError(
        result.message ||
          "Unable to complete this operation."
      );

    }
  }

  return (
    <div className="space-y-7">

      {/* Top actions */}

      <div className="flex flex-wrap items-center justify-between gap-3">

        <Link
          to="/kiosk/menu"
          className="inline-flex min-h-12 items-center gap-2 rounded-xl border border-[#6F4E37]/10 bg-[#FFFCF8] px-5 py-3 text-sm font-medium text-[#6F4E37] hover:bg-[#E7D8C8]"
        >
          <ArrowLeft size={19} />
          Back to Menu
        </Link>

        <button
          type="button"
          disabled={isLoading || isMutating}
          onClick={() => refreshCart()}
          className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-[#FFFCF8] px-5 py-3 text-sm font-medium text-[#6F4E37] disabled:opacity-50"
        >
          <RefreshCw
            size={18}
            className={
              isLoading ? "animate-spin" : ""
            }
          />

          Refresh Cart

        </button>

      </div>

      {/* Hero */}

      <section className="relative overflow-hidden rounded-[30px] bg-gradient-to-br from-[#2D1B14] via-[#4B3023] to-[#6F4E37] px-6 py-9 text-white md:px-10 md:py-12">

        <ShoppingBag
          size={210}
          strokeWidth={0.7}
          className="pointer-events-none absolute -bottom-10 -right-5 rotate-[-12deg] text-white/5"
        />

        <div className="relative z-10">

          <p className="mb-3 text-xs font-medium uppercase tracking-[0.2em] text-[#E5B98E]">
            Your delicious selections
          </p>

          <h1 className="text-3xl font-semibold md:text-5xl">
            Your Table Cart
          </h1>

          <p className="mt-4 max-w-xl text-sm leading-relaxed text-white/70">
            Review your favourite drinks and treats
            before placing your order.
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3">

            <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm">

              <Armchair
                size={18}
                className="text-[#C68E58]"
              />

              Table {session?.tableNumber}

            </div>

            <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm">

              <Users
                size={18}
                className="text-[#C68E58]"
              />

              {session?.guestCount}{" "}
              {session?.guestCount === 1
                ? "Guest"
                : "Guests"}

            </div>

          </div>

        </div>

      </section>

      <KioskScrollToTop />

      {!editingItem && !confirmation && (
        <KioskErrorNotification
          message={error || (needsRefresh
            ? "Please refresh your cart before making changes."
            : "")}
          needsRefresh={needsRefresh}
          isRetrying={isLoading}
          onDismiss={needsRefresh ? undefined : clearMessages}
          onRetry={needsRefresh ? refreshCart : undefined}
        />
      )}

      {successMessage && !error && (
        <div
          role="status"
          className="fixed left-1/2 top-24 z-50 flex w-[calc(100%-32px)] max-w-md -translate-x-1/2 items-center gap-3 rounded-2xl border border-green-200 bg-[#FFFCF8] p-4 text-green-800 shadow-xl"
        >
          <CheckCircle2 size={24} className="shrink-0" />
          <p className="flex-1 text-sm font-medium">
            {successMessage}
          </p>
          <button
            type="button"
            aria-label="Dismiss message"
            onClick={clearMessages}
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl hover:bg-green-50"
          >
            <X size={20} />
          </button>
        </div>
      )}

      {/* Loading */}

      {!hasLoaded && isLoading ? (

        <div className="flex min-h-[300px] flex-col items-center justify-center gap-4 rounded-3xl bg-[#FFFCF8]">

          <Loader2
            size={36}
            className="animate-spin text-[#C68E58]"
          />

          <p className="font-medium text-[#6F4E37]">
            Loading your table cart...
          </p>

        </div>

      ) : !hasLoaded ? (

        <div className="rounded-3xl bg-[#FFFCF8] p-10 text-center">

          <AlertCircle
            size={45}
            className="mx-auto mb-4 text-[#C68E58]"
          />

          <h2 className="text-xl font-semibold">
            Unable to load your cart
          </h2>

          <p className="mt-3 text-sm text-[#6F4E37]">
            {error ||
              "Please refresh to retrieve your table cart."}
          </p>

          <button
            type="button"
            onClick={() => refreshCart()}
            disabled={isLoading || isMutating}
            className="mt-6 inline-flex min-h-12 items-center gap-2 rounded-xl bg-[#6F4E37] px-6 py-3 text-white"
          >
            <RefreshCw size={18} />
            Try Again
          </button>

        </div>

      ) : items.length === 0 ? (

        /* Empty cart */

        <div className="rounded-[30px] bg-[#FFFCF8] px-6 py-16 text-center">

          <div className="mx-auto mb-6 flex h-28 w-28 items-center justify-center rounded-full bg-[#E7D8C8]/60">

            <ShoppingBag
              size={50}
              strokeWidth={1.4}
              className="text-[#6F4E37]"
            />

          </div>

          <h2 className="text-2xl font-semibold text-[#2D1B14]">
            Your cart is waiting for something delicious
          </h2>

          <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-[#6F4E37]">
            Explore our menu and discover your next
            favourite coffee or freshly prepared treat.
          </p>

          <Link
            to="/kiosk/menu"
            className="mt-7 inline-flex min-h-14 items-center gap-2 rounded-xl bg-[#6F4E37] px-7 py-3 font-medium text-white"
          >
            <Coffee size={20} />
            Explore Our Menu
          </Link>

        </div>

      ) : (

        <div className="grid items-start gap-7 lg:grid-cols-[1.65fr_1fr]">

          {/* Cart items */}

          <div className="space-y-5">

            <div className="flex flex-wrap items-center justify-between gap-3">

              <div>

                <h2 className="text-2xl font-semibold text-[#2D1B14]">
                  Your Items
                </h2>

                <p className="mt-1 text-sm text-[#6F4E37]">
                  {selectedItems.length} selections ·{" "}
                  {selectedQuantity} total items
                </p>

              </div>

              <button
                type="button"
                disabled={controlsDisabled}
                onClick={openClearConfirmation}
                className="flex min-h-12 items-center gap-2 rounded-xl bg-red-50 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-100 disabled:opacity-40"
              >
                <Trash2 size={17} />
                Clear Cart
              </button>

            </div>

            {needsRefresh && (

              <div className="rounded-xl bg-amber-50 p-4 text-sm text-amber-800">
                Showing your last confirmed cart.
                Refresh before making further changes.
              </div>

            )}

            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#6F4E37]/10 bg-[#FFFCF8] p-4">
  <label className="flex min-h-12 cursor-pointer items-center gap-3 text-sm font-semibold text-[#6F4E37]">
    <input
      type="checkbox"
      checked={allSelected}
      disabled={controlsDisabled || validItems.length === 0}
      onChange={toggleAll}
      className="h-6 w-6 accent-[#6F4E37]"
    />
    Select All
  </label>

  <span className="text-sm text-[#A67B5B]">
    {selectedItems.length} of {items.length} selected
  </span>
</div>

{items.map((item) => (

              <KioskCartItem
                key={item.id}
                item={item}
                disabled={controlsDisabled}
                isUpdating={
                  isMutating &&
                  mutationType === "QUANTITY" &&
                  activeItemId === item.id
                }
                onQuantityChange={handleQuantityChange}
                selected={item.valid === true && !excludedIds.includes(item.id)}
                onToggle={toggleItem}
                onEdit={openEdit}
                onRemove={openRemoveConfirmation}
              />

            ))}

            <div className="flex flex-wrap gap-3 pt-2">

              <Link
                to="/kiosk/menu"
                className="inline-flex min-h-12 items-center gap-2 rounded-xl border border-[#6F4E37]/15 bg-[#FFFCF8] px-5 py-3 text-sm font-medium text-[#6F4E37]"
              >
                <ArrowLeft size={18} />
                Continue Ordering
              </Link>

              <Link
                to="/kiosk/customize"
                className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-[#E7D8C8] px-5 py-3 text-sm font-medium text-[#6F4E37]"
              >
                <Coffee size={18} />
                Craft More Coffee
              </Link>

            </div>

          </div>

          {/* Order summary */}

          <aside className="space-y-5 lg:sticky lg:top-28">

            <div className="overflow-hidden rounded-[28px] border border-[#6F4E37]/10 bg-[#FFFCF8] shadow-sm">

              <div className="bg-[#2D1B14] p-6 text-white">

                <div className="flex items-center gap-3">

                  <ReceiptText
                    size={25}
                    className="text-[#C68E58]"
                  />

                  <h2 className="text-xl font-semibold">
                    Order Summary
                  </h2>

                </div>

                <p className="mt-2 text-xs text-[#D7B89C]">
                  Table {session?.tableNumber}
                </p>

              </div>

              <div className="space-y-5 p-6">

                <div className="flex items-center justify-between text-sm text-[#6F4E37]">

                  <span>Selected products</span>

                  <span className="font-medium">
                    {selectedItems.length}
                  </span>

                </div>

                <div className="flex items-center justify-between text-sm text-[#6F4E37]">

                  <span>Total quantity</span>

                  <span className="font-medium">
                    {selectedQuantity}
                  </span>

                </div>

                <div className="flex items-center justify-between text-sm text-[#6F4E37]">

                  <span>Subtotal</span>

                  <span className="font-medium">
                    {formatPrice(selectedSubtotal)}
                  </span>

                </div>

                {cart.invalidItemCount > 0 && (

                  <div className="flex items-start gap-2 rounded-xl bg-red-50 p-3 text-xs leading-relaxed text-red-700">

                    <AlertCircle
                      size={18}
                      className="shrink-0"
                    />

                    <span>

                      {cart.invalidItemCount} unavailable{" "}
                      {cart.invalidItemCount === 1
                        ? "item is"
                        : "items are"}{" "}
                      excluded from the subtotal.
                      Please edit or remove them.

                    </span>

                  </div>

                )}

                <div className="border-t border-[#6F4E37]/10 pt-5">

                  <p className="text-sm text-[#A67B5B]">
                    Selected Order Subtotal
                  </p>

                  <p className="mt-2 text-3xl font-semibold text-[#2D1B14]">
                    {formatPrice(selectedSubtotal)}
                  </p>

                </div>

                <button
  type="button"
  disabled={
    isPlacing ||
    (!pendingRequest &&
      (controlsDisabled || selectedItems.length === 0))
  }
  onClick={() => {
    clearOrderError();
    setOrderConfirmationOpen(true);
  }}
  className="flex min-h-14 w-full items-center justify-center gap-3 rounded-2xl bg-[#6F4E37] px-5 py-4 font-semibold text-white hover:bg-[#4B3023] disabled:cursor-not-allowed disabled:opacity-50"
>
  <ShoppingBag size={21} />
  {pendingRequest ? "Retry Order" : "Place Selected Order"}
</button>

<p className="text-center text-xs leading-relaxed text-[#A67B5B]">
  A 5% service charge, capped at LKR 250.00, applies to your final table bill.
</p>

<OrderConfirmationModal
  open={orderConfirmationOpen}
  cart={{
    ...cart,
    items: selectedItems,
    itemCount: selectedItems.length,
    totalQuantity: selectedQuantity,
    subtotal: selectedSubtotal,
  }}
  isPlacing={isPlacing}
  error={orderError}
  pendingRequest={pendingRequest}
  onClose={() => setOrderConfirmationOpen(false)}
  onConfirm={handlePlaceOrder}
/>

              </div>

            </div>

            <div className="rounded-2xl border border-[#C68E58]/20 bg-[#FFFCF8] p-5">

              <div className="flex items-start gap-3">

                <Coffee
                  size={25}
                  className="shrink-0 text-[#C68E58]"
                />

                <div>

                  <h3 className="text-sm font-semibold text-[#2D1B14]">
                    Freshly prepared for your table
                  </h3>

                  <p className="mt-2 text-xs leading-relaxed text-[#6F4E37]">
                    Your selections belong to your
                    current table session. You can
                    continue exploring the menu and
                    update your cart at any time before
                    placing an order.
                  </p>

                </div>

              </div>

            </div>

          </aside>

        </div>

      )}

      {/* Edit modal */}

      {editingItem && (

        <CartEditModal
          key={editingItem.id}
          item={editingItem}
          isSaving={isMutating}
          needsRefresh={needsRefresh}
          onSave={handleSaveEdit}
          onClose={closeEdit}
        />

      )}

      {/* Confirmation dialog */}

      {confirmation && (

        <CartConfirmDialog
          title={confirmation.title}
          message={confirmation.message}
          confirmLabel={confirmation.confirmLabel}
          isProcessing={isMutating}
          error={confirmationError}
          onConfirm={handleConfirmation}
          onClose={closeConfirmation}
        />

      )}

      <div className="flex items-center justify-center gap-2 py-5 text-center text-sm text-[#A67B5B]">

        <Coffee size={19} />

        Good coffee. Good food. Good moments.

      </div>

    </div>
  );
}