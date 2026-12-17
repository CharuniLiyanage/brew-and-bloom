import {
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Coffee,
  LoaderCircle,
  RefreshCw,
  ShoppingBag,
  Trash2,
  X,
} from "lucide-react";

import { Link } from "react-router-dom";

import CartItemCard from "../../components/cart/CartItemCard";
import CartOrderSummary from "../../components/cart/CartOrderSummary";
import CartEmptyState from "../../components/cart/CartEmptyState";
import CartConfirmDialog from "../../components/cart/CartConfirmDialog";
import CartEditModal from "../../components/cart/CartEditModal";

import useCartStore from "../../store/cartStore";
import useCartSession from "../../hooks/useCartSession";
import useAuthStore from "../../store/authStore";

const EMPTY_ITEMS = [];

export default function CartPage() {
  const { isCustomer, user } = useCartSession();

  // Cart Store

  const cart = useCartStore((state) => state.cart);

  const isLoading = useCartStore(
    (state) => state.isLoading
  );

  const isMutating = useCartStore(
    (state) => state.isMutating
  );

  const activeItemId = useCartStore(
    (state) => state.activeItemId
  );

  const mutationType = useCartStore(
    (state) => state.mutationType
  );

  const hasLoaded = useCartStore(
    (state) => state.hasLoaded
  );

  const needsRefresh = useCartStore(
    (state) => state.needsRefresh
  );

  const error = useCartStore(
    (state) => state.error
  );

  const successMessage = useCartStore(
    (state) => state.successMessage
  );

  const refreshCart = useCartStore(
    (state) => state.refreshCart
  );

  const updateQuantity = useCartStore(
    (state) => state.updateQuantity
  );

  const updateItem = useCartStore(
    (state) => state.updateItem
  );

  const removeItem = useCartStore(
    (state) => state.removeItem
  );

  const clearCart = useCartStore(
    (state) => state.clearCart
  );

  const clearMessages = useCartStore(
    (state) => state.clearMessages
  );

  // Dialog States

  const [editingItem, setEditingItem] =
    useState(null);

  const [confirmation, setConfirmation] =
    useState(null);

  const [confirmationError, setConfirmationError] =
    useState("");

  // Selection States

  const [selectedIds, setSelectedIds] =
    useState(() => new Set());

  const knownItemIdsRef = useRef(new Set());

  const selectAllRef = useRef(null);

  // Bulk Removal States

  const [isBulkRemoving, setIsBulkRemoving] =
    useState(false);

  const [bulkSuccess, setBulkSuccess] =
    useState("");

  const [bulkError, setBulkError] =
    useState("");

  const bulkLockRef = useRef(false);

  const items = cart?.items || EMPTY_ITEMS;

  const controlsDisabled =
    isLoading ||
    isMutating ||
    isBulkRemoving ||
    needsRefresh;

  // Load Latest Cart

  useEffect(() => {
    if (isCustomer) {
      refreshCart();
    }
  }, [isCustomer, user?.id, refreshCart]);

  // Reset selection when customer account changes.

  useEffect(() => {
    knownItemIdsRef.current = new Set();

    setSelectedIds(new Set());
    setEditingItem(null);
    setConfirmation(null);
    setConfirmationError("");
    setBulkSuccess("");
    setBulkError("");
  }, [user?.id, isCustomer]);

  // Synchronize Selection With Backend Cart

  useEffect(() => {
    if (!isCustomer || !hasLoaded) return;

    const previousKnownIds =
      knownItemIdsRef.current;

    const currentIds = new Set(
      items.map((item) => item.id)
    );

    setSelectedIds((previous) => {
      const next = new Set();

      for (const item of items) {
        if (item.valid !== true) continue;

        const isNewItem =
          !previousKnownIds.has(item.id);

        const wasSelected =
          previous.has(item.id);

        if (isNewItem || wasSelected) {
          next.add(item.id);
        }
      }

      return next;
    });

    knownItemIdsRef.current = currentIds;
  }, [items, hasLoaded, isCustomer, user?.id]);

  // Available Items

  const selectableItems = useMemo(
    () =>
      items.filter(
        (item) => item.valid === true
      ),
    [items]
  );

  // Selected Items

  const selectedItems = useMemo(
    () =>
      selectableItems.filter(
        (item) => selectedIds.has(item.id)
      ),
    [selectableItems, selectedIds]
  );

  const selectedItemCount =
    selectedItems.length;

  const selectableItemCount =
    selectableItems.length;

  const allSelected =
    selectableItemCount > 0 &&
    selectedItemCount === selectableItemCount;

  const partiallySelected =
    selectedItemCount > 0 &&
    !allSelected;

  // Indeterminate Select All Checkbox

  useEffect(() => {
    if (selectAllRef.current) {
      selectAllRef.current.indeterminate =
        partiallySelected;
    }
  }, [partiallySelected, allSelected]);

  function clearAllMessages() {
    clearMessages();
    setBulkSuccess("");
    setBulkError("");
  }

  // Individual Selection

  function handleSelectionChange(itemId, checked) {
    if (controlsDisabled) return;

    const item = items.find(
      (entry) => entry.id === itemId
    );

    if (!item || item.valid !== true) {
      return;
    }

    setSelectedIds((previous) => {
      const next = new Set(previous);

      if (checked) {
        next.add(itemId);
      } else {
        next.delete(itemId);
      }

      return next;
    });
  }

  // Select All

  function handleSelectAll() {
    if (controlsDisabled) return;

    setSelectedIds(
      new Set(
        selectableItems.map(
          (item) => item.id
        )
      )
    );
  }

  // Deselect All

  function handleDeselectAll() {
    if (controlsDisabled) return;

    setSelectedIds(new Set());
  }

  function handleToggleAll(event) {
    if (event.target.checked) {
      handleSelectAll();
    } else {
      handleDeselectAll();
    }
  }

  // Edit Item

  function openEdit(item) {
    if (controlsDisabled) return;

    clearAllMessages();
    setEditingItem(item);
  }

  function closeEdit() {
    if (!isMutating && !isBulkRemoving) {
      setEditingItem(null);
    }
  }

  async function handleSaveEdit(itemId, payload) {
    const result = await updateItem(
      itemId,
      payload
    );

    if (result.success) {
      setEditingItem(null);
    }

    return result;
  }

  // Quantity Update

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

    clearAllMessages();

    await updateQuantity(
      itemId,
      quantity
    );
  }

  // Remove Individual Item

  function openRemoveConfirmation(item) {
    if (controlsDisabled) return;

    clearAllMessages();
    setConfirmationError("");

    setConfirmation({
      type: "REMOVE",
      item,
    });
  }

  // Remove Selected Items

  function openRemoveSelectedConfirmation() {
    if (
      controlsDisabled ||
      selectedItemCount === 0
    ) {
      return;
    }

    clearAllMessages();
    setConfirmationError("");

    setConfirmation({
      type: "REMOVE_SELECTED",

      itemIds: selectedItems.map(
        (item) => item.id
      ),

      count: selectedItemCount,
    });
  }

  // Clear Cart

  function openClearConfirmation() {
    if (controlsDisabled) return;

    clearAllMessages();
    setConfirmationError("");

    setConfirmation({
      type: "CLEAR",
    });
  }

  function closeConfirmation() {
    if (
      !isMutating &&
      !isBulkRemoving &&
      !bulkLockRef.current
    ) {
      setConfirmation(null);
      setConfirmationError("");
    }
  }

  // Sequential Bulk Removal

  async function removeSelectedItems(itemIds) {
    if (bulkLockRef.current) return;

    bulkLockRef.current = true;

    setIsBulkRemoving(true);
    setBulkError("");
    setBulkSuccess("");

    const originalUserId =
      useAuthStore.getState().user?.id;

    let removedCount = 0;
    let failureMessage = "";

    function isSameCustomer() {
      const auth = useAuthStore.getState();

      return Boolean(
        originalUserId &&
        auth.isAuthenticated &&
        auth.accessToken &&
        auth.expiresAt > Date.now() &&
        auth.user?.id === originalUserId &&
        auth.user?.role === "CUSTOMER"
      );
    }

    try {
      for (const itemId of itemIds) {
        // Stop if the account or session changes.

        if (!isSameCustomer()) {
          return;
        }

        const currentState =
          useCartStore.getState();

        // Stop if the cart needs reconciliation.

        if (currentState.needsRefresh) {
          failureMessage =
            "Refresh your cart before removing more items.";

          break;
        }

        const itemStillExists =
          currentState.cart?.items?.some(
            (item) => item.id === itemId
          );

        if (!itemStillExists) {
          continue;
        }

        // Each request must finish before the next starts.

        const result = await removeItem(itemId);

        if (!isSameCustomer()) {
          return;
        }

        if (result?.success) {
          removedCount += 1;

          setSelectedIds((previous) => {
            const next = new Set(previous);

            next.delete(itemId);

            return next;
          });
        } else {
          failureMessage =
            result?.message ||
            "Unable to remove one of the selected items.";

          break;
        }
      }

      if (!isSameCustomer()) {
        return;
      }

      if (failureMessage) {
        setBulkError(
          `${removedCount} item(s) confirmed removed. ${failureMessage} Refresh your cart to check the remaining items.`
        );
      } else {
        clearMessages();

        setBulkSuccess(
          `${removedCount} selected item(s) removed successfully.`
        );
      }

    } catch {
      if (isSameCustomer()) {
        setBulkError(
          `${removedCount} item(s) confirmed removed. Removal could not be completed. Please refresh your cart.`
        );
      }
    } finally {
      bulkLockRef.current = false;

      setIsBulkRemoving(false);
      setConfirmation(null);
      setConfirmationError("");
    }
  }

  // Confirmation Handler

  async function handleConfirmation() {
    if (
      !confirmation ||
      controlsDisabled ||
      bulkLockRef.current
    ) {
      return;
    }

    setConfirmationError("");

    if (
      confirmation.type === "REMOVE_SELECTED"
    ) {
      await removeSelectedItems(
        confirmation.itemIds
      );

      return;
    }

    const result =
      confirmation.type === "CLEAR"
        ? await clearCart()
        : await removeItem(
            confirmation.item.id
          );

    if (
      result.success ||
      result.needsRefresh ||
      result.cancelled
    ) {
      setConfirmation(null);
      setConfirmationError("");

      return;
    }

    setConfirmationError(
      result.message ||
        "Unable to complete this action."
    );
  }

  // Refresh Handler

  async function handleRefreshCart() {
    if (isMutating || isBulkRemoving) {
      return;
    }

    setBulkSuccess("");
    setBulkError("");

    await refreshCart();
  }

  // Confirmation Dialog Content

  function getConfirmationContent() {
    if (!confirmation) return null;

    switch (confirmation.type) {
      case "CLEAR":
        return {
          title: "Clear Your Shopping Cart?",

          message:
            "All items, including unselected items, will be removed from your shopping cart.",

          confirmLabel: "Clear Cart",
        };

      case "REMOVE_SELECTED":
        return {
          title: "Remove Selected Items?",

          message:
            `Remove ${confirmation.count} selected item(s) from your cart? Unselected items will remain in your shopping cart.`,

          confirmLabel: "Remove Selected",
        };

      default:
        return {
          title: "Remove This Item?",

          message:
            `Remove ${confirmation.item.productName} from your shopping cart?`,

          confirmLabel: "Remove Item",
        };
    }
  }

  const confirmationContent =
    getConfirmationContent();

  const displayedSuccess =
    bulkSuccess || successMessage;

  const displayedError =
    bulkError || error;

  // Customer Access Guard

  if (!isCustomer) {
    return (
      <section className="section-container py-20 text-center">

        <ShoppingBag
          size={45}
          className="mx-auto text-coffee"
        />

        <h1 className="mt-5 text-2xl font-semibold text-espresso">
          Sign in to view your cart
        </h1>

        <Link
          to="/login"
          className="btn-primary mt-6"
        >
          Sign In
        </Link>

      </section>
    );
  }

  return (
    <div className="min-h-screen bg-cream">

      {/* Page Hero */}

      <section className="relative overflow-hidden bg-gradient-to-br from-espresso via-coffee-dark to-coffee text-soft-white">

        <div
          aria-hidden="true"
          className="absolute -right-24 -top-24 h-80 w-80 rounded-full bg-caramel/10 blur-3xl"
        />

        <div
          aria-hidden="true"
          className="absolute -bottom-24 left-10 h-64 w-64 rounded-full bg-sage/10 blur-3xl"
        />

        <div className="section-container relative py-10 md:py-16">

          <Link
            to="/menu"
            className="inline-flex items-center gap-2 text-xs font-medium text-cream/80 transition hover:text-caramel"
          >
            <ArrowLeft size={16} />
            Continue Shopping
          </Link>

          <div className="mt-7 flex items-center justify-between gap-5">

            <div>
              <p className="text-xs font-medium uppercase tracking-[0.25em] text-caramel">
                Your Perfect Coffee Moment
              </p>

              <h1 className="mt-3 text-3xl font-semibold tracking-tight md:text-5xl">
                Your Shopping Cart
              </h1>

              <p className="mt-4 max-w-xl text-sm leading-relaxed text-cream/70">
                A little happiness, ready to be yours.
                Select your favorite drinks and treats
                before placing your order.
              </p>
            </div>

            <div className="hidden h-24 w-24 shrink-0 items-center justify-center rounded-3xl border border-white/15 bg-white/5 md:flex">
              <ShoppingBag
                size={46}
                strokeWidth={1.3}
                className="text-caramel"
              />
            </div>

          </div>

        </div>

      </section>

      {/* Cart Content */}

      <section className="section-container py-8 md:py-12">

        {/* Success Message */}

        {displayedSuccess &&
          !displayedError &&
          !needsRefresh &&
          !isBulkRemoving && (

            <div
              role="status"
              className="mb-5 flex items-center justify-between gap-4 rounded-2xl border border-sage/40 bg-sage/10 p-4"
            >

              <div className="flex items-center gap-3">
                <CheckCircle2
                  size={21}
                  className="shrink-0 text-success"
                />

                <p className="text-sm font-medium text-success">
                  {displayedSuccess}
                </p>
              </div>

              <button
                type="button"
                aria-label="Dismiss success message"
                onClick={clearAllMessages}
                className="rounded-full p-1 text-muted hover:bg-sage/20"
              >
                <X size={17} />
              </button>

            </div>
          )}

        {/* Error Message */}

        {(displayedError || needsRefresh) &&
          !isBulkRemoving && (

            <div
              role="alert"
              className="mb-5 rounded-2xl border border-danger/20 bg-soft-white p-4"
            >

              <div className="flex items-start gap-3">

                <AlertCircle
                  size={22}
                  className="shrink-0 text-danger"
                />

                <div className="min-w-0 flex-1">

                  <h3 className="text-sm font-semibold text-danger">
                    Cart Notice
                  </h3>

                  <p className="mt-1 text-xs leading-relaxed text-muted">
                    {displayedError ||
                      "Refresh your cart to retrieve its latest state."}
                  </p>

                  {(needsRefresh ||
                    bulkError ||
                    !hasLoaded) && (

                      <button
                        type="button"
                        disabled={
                          isLoading ||
                          isMutating ||
                          isBulkRemoving
                        }
                        onClick={handleRefreshCart}
                        className="btn-secondary mt-4"
                      >
                        <RefreshCw
                          size={15}
                          className={
                            isLoading
                              ? "animate-spin"
                              : ""
                          }
                        />

                        Refresh Cart
                      </button>
                    )}

                </div>

                {!needsRefresh &&
                  !bulkError &&
                  hasLoaded && (

                    <button
                      type="button"
                      aria-label="Dismiss error"
                      onClick={clearAllMessages}
                      className="rounded-full p-1 text-muted"
                    >
                      <X size={17} />
                    </button>
                  )}

              </div>

            </div>
          )}

        {/* Bulk Removal Progress */}

        {isBulkRemoving && (
          <div
            role="status"
            className="mb-5 flex items-center gap-3 rounded-2xl border border-border bg-soft-white p-4"
          >
            <LoaderCircle
              size={22}
              className="animate-spin text-coffee"
            />

            <p className="text-sm text-coffee">
              Removing selected items...
            </p>
          </div>
        )}

        {/* Loading State */}

        {!hasLoaded && isLoading ? (

          <div className="flex min-h-72 flex-col items-center justify-center rounded-3xl border border-border bg-soft-white p-8">

            <LoaderCircle
              size={38}
              className="animate-spin text-coffee"
            />

            <p className="mt-4 text-sm text-muted">
              Loading your shopping cart...
            </p>

          </div>

        ) : !hasLoaded ? (

          <div className="rounded-3xl border border-border bg-soft-white p-10 text-center">

            <Coffee
              size={42}
              className="mx-auto text-coffee-light"
            />

            <h2 className="mt-4 text-xl font-semibold text-espresso">
              Unable to Load Your Cart
            </h2>

            <p className="mt-2 text-sm text-muted">
              Please refresh your cart to continue.
            </p>

            <button
              type="button"
              disabled={isLoading || isMutating}
              onClick={handleRefreshCart}
              className="btn-secondary mt-5"
            >
              <RefreshCw size={16} />
              Try Again
            </button>

          </div>

        ) : !cart || cart.itemCount === 0 ? (

          <CartEmptyState />

        ) : (

          <div className="grid items-start gap-7 lg:grid-cols-[minmax(0,1fr)_360px] xl:grid-cols-[minmax(0,1fr)_400px]">

            {/* Cart Items */}

            <div className="min-w-0 space-y-5">

              {/* Cart Header */}

              <div className="flex flex-wrap items-center justify-between gap-3">

                <div>
                  <h2 className="text-xl font-semibold text-espresso">
                    Your Items ({cart.itemCount})
                  </h2>

                  <p className="mt-1 text-xs text-muted">
                    {cart.totalQuantity}{" "}
                    {cart.totalQuantity === 1
                      ? "item"
                      : "items"}{" "}
                    in your shopping cart
                  </p>
                </div>

                <div className="flex items-center gap-3">

                  <button
                    type="button"
                    aria-label="Refresh shopping cart"
                    disabled={
                      isLoading ||
                      isMutating ||
                      isBulkRemoving
                    }
                    onClick={handleRefreshCart}
                    className="flex h-10 w-10 items-center justify-center rounded-full border border-border bg-soft-white text-coffee transition hover:border-coffee disabled:opacity-40"
                  >
                    <RefreshCw
                      size={17}
                      className={
                        isLoading
                          ? "animate-spin"
                          : ""
                      }
                    />
                  </button>

                  <button
                    type="button"
                    disabled={controlsDisabled}
                    onClick={openClearConfirmation}
                    className="inline-flex items-center gap-2 text-xs font-medium text-danger hover:underline disabled:opacity-40"
                  >
                    <Trash2 size={16} />
                    Clear Cart
                  </button>

                </div>

              </div>

              {/* Selection Toolbar */}

              <div className="rounded-2xl border border-border bg-soft-white p-4 shadow-soft md:p-5">

                <div className="flex flex-wrap items-center justify-between gap-4">

                  <label className="flex cursor-pointer items-center gap-3">

                    <input
                      ref={selectAllRef}
                      type="checkbox"
                      checked={allSelected}
                      disabled={
                        controlsDisabled ||
                        selectableItemCount === 0
                      }
                      onChange={handleToggleAll}
                      className="h-5 w-5 cursor-pointer rounded border-border accent-coffee disabled:cursor-not-allowed disabled:opacity-40"
                    />

                    <span className="text-sm font-semibold text-espresso">
                      Select All
                    </span>

                  </label>

                  <span
                    aria-live="polite"
                    className="rounded-full bg-cream px-3 py-1.5 text-xs font-medium text-coffee"
                  >
                    {selectedItemCount} of{" "}
                    {selectableItemCount} available selected
                  </span>

                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">

                  <button
                    type="button"
                    disabled={
                      controlsDisabled ||
                      selectedItemCount === 0
                    }
                    onClick={handleDeselectAll}
                    className="text-xs font-medium text-coffee hover:underline disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Deselect All
                  </button>

                  <button
                    type="button"
                    disabled={
                      controlsDisabled ||
                      selectedItemCount === 0
                    }
                    onClick={
                      openRemoveSelectedConfirmation
                    }
                    className="inline-flex items-center gap-2 text-xs font-medium text-danger hover:underline disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <Trash2 size={15} />

                    Remove Selected
                    ({selectedItemCount})
                  </button>

                </div>

                {cart.invalidItemCount > 0 && (
                  <p className="mt-3 text-xs text-muted">
                    Unavailable items are excluded
                    from selection.
                  </p>
                )}

              </div>

              {/* Refresh Notice */}

              {needsRefresh && (
                <p className="rounded-xl bg-caramel/10 p-3 text-xs leading-relaxed text-coffee">
                  Showing the last confirmed cart.
                  Refresh before making further changes.
                </p>
              )}

              {/* Individual Cart Items */}

              {items.map((item) => (
                <CartItemCard
                  key={item.id}

                  item={item}

                  selected={
                    selectedIds.has(item.id) &&
                    item.valid === true
                  }

                  disabled={controlsDisabled}

                  isUpdating={
                    isMutating &&
                    mutationType === "QUANTITY" &&
                    activeItemId === item.id
                  }

                  onSelectionChange={
                    handleSelectionChange
                  }

                  onQuantityChange={
                    handleQuantityChange
                  }

                  onEdit={openEdit}

                  onRemove={
                    openRemoveConfirmation
                  }
                />
              ))}

              {/* Shopping Links */}

              <div className="flex flex-wrap gap-3 pt-2">

                <Link
                  to="/menu"
                  className="btn-secondary"
                >
                  <ArrowLeft size={16} />
                  Continue Shopping
                </Link>

                <Link
                  to="/customize"
                  className="btn-secondary"
                >
                  <Coffee size={17} />
                  Craft More Coffee
                </Link>

              </div>

            </div>

            {/* Selected Items Order Summary */}

            <CartOrderSummary
              cart={cart}
              selectedItems={selectedItems}
              disabled={controlsDisabled}
              checkoutImplemented={false}
            />

          </div>

        )}

      </section>

      {/* Edit Modal */}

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

      {/* Confirmation Dialog */}

      {confirmation && confirmationContent && (
        <CartConfirmDialog
          title={confirmationContent.title}
          message={confirmationContent.message}
          confirmLabel={
            confirmationContent.confirmLabel
          }
          isProcessing={
            isMutating || isBulkRemoving
          }
          error={confirmationError}
          onConfirm={handleConfirmation}
          onClose={closeConfirmation}
        />
      )}

    </div>
  );
}