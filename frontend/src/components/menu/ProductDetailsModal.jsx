import {
  useEffect,
  useRef,
  useState,
} from "react";

import {
  X,
  Coffee,
  Star,
  Layers,
  SlidersHorizontal,
  LoaderCircle,
  AlertCircle,
  RefreshCw,
  CheckCircle2,
  Info,
} from "lucide-react";

import menuService from "../../services/menuService";

import useCoffeePrice from "../../hooks/useCoffeePrice";

import QuantitySelector from "../customize/QuantitySelector";
import SpecialInstructions from "../customize/SpecialInstructions";

import MenuOrderButton from "./MenuOrderButton";
import { formatMenuPrice } from "./MenuProductCard";

export default function ProductDetailsModal({
  product,
  customizable = false,
  isAuthenticated = false,
  isStaffAccount = false,
  isAdding = false,
  orderDisabled = false,
  needsRefresh = false,
  onRefreshCart,
  onCustomize,
  onAddToCart,
  onClose,
}) {
  const dialogRef = useRef(null);
  const submitLock = useRef(false);

  const [details, setDetails] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [orderError, setOrderError] = useState("");

  const [imageFailed, setImageFailed] =
    useState(false);

  const [retryKey, setRetryKey] = useState(0);

  const [selectedSizeId, setSelectedSizeId] =
    useState(null);

  const [quantity, setQuantity] = useState(1);

  const [specialInstructions, setSpecialInstructions] =
    useState("");

  const productSlug = product?.slug;

  useEffect(() => {
    const dialog = dialogRef.current;

    if (!dialog) return;

    const previousFocus = document.activeElement;
    const previousOverflow = document.body.style.overflow;

    if (!dialog.open) {
      dialog.showModal();
    }

    document.body.style.overflow = "hidden";

    return () => {
      if (dialog.open) {
        dialog.close();
      }

      document.body.style.overflow = previousOverflow;

      if (
        previousFocus instanceof HTMLElement &&
        previousFocus.isConnected
      ) {
        previousFocus.focus();
      }
    };
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    async function loadDetails() {
      setLoading(true);
      setError("");
      setOrderError("");
      setDetails(null);
      setSelectedSizeId(null);

      try {
        const data = await menuService.getProductDetails(
          productSlug,
          { signal: controller.signal }
        );

        if (controller.signal.aborted) return;

        if (
          !data?.product ||
          data.product.id !== product.id ||
          !Array.isArray(data.sizes) ||
          !Array.isArray(data.customizationGroups)
        ) {
          throw new Error("Invalid product response.");
        }

        const availableSizes = data.sizes
          .filter((size) => size.available === true)
          .sort(
            (a, b) =>
              (a.displayOrder ?? 0) -
              (b.displayOrder ?? 0)
          );

        const defaultSize =
          availableSizes.find((size) => size.defaultSize) ||
          availableSizes[0] ||
          null;

        setSelectedSizeId(defaultSize?.id || null);
        setDetails(data);
      } catch (err) {
        if (controller.signal.aborted) return;

        setError(
          err.response?.data?.message ||
            err.message ||
            "Unable to load product details."
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    if (productSlug) {
      loadDetails();
    }

    return () => controller.abort();
  }, [productSlug, product.id, retryKey]);

  const currentProduct = details?.product || product;

  const sizes = [...(details?.sizes || [])]
    .filter((size) => size.available === true)
    .sort(
      (a, b) =>
        (a.displayOrder ?? 0) -
        (b.displayOrder ?? 0)
    );

  const groups = [...(details?.customizationGroups || [])]
    .filter((assignment) => assignment.active !== false)
    .sort(
      (a, b) =>
        (a.displayOrder ?? 0) -
        (b.displayOrder ?? 0)
    )
    .map(
      (assignment) =>
        assignment.customizationGroup || assignment
    )
    .filter((group) => group.active !== false);

  const selectedSize = sizes.find(
    (size) => size.id === selectedSizeId
  );

  const requiresSize =
    currentProduct.hasSizes || sizes.length > 0;

  const requiresCustomization =
    Boolean(currentProduct.customizable) ||
    groups.length > 0;

  const canCustomize =
    customizable &&
    requiresCustomization &&
    currentProduct.available === true;

  const configurationUnavailable =
    (requiresCustomization && !canCustomize) ||
    (requiresSize && sizes.length === 0);

  const canCalculate =
    Boolean(details) &&
    !loading &&
    !error &&
    currentProduct.active !== false &&
    currentProduct.available === true &&
    !requiresCustomization &&
    !configurationUnavailable &&
    (!requiresSize || Boolean(selectedSize)) &&
    Number.isInteger(quantity) &&
    quantity >= 1 &&
    quantity <= 20 &&
    specialInstructions.length <= 500;

  const {
    price,
    priceError,
    isCalculating,
    isPriceReady,
    retryPrice,
  } = useCoffeePrice({
    productId: details?.product?.id || null,
    productSizeId: selectedSizeId,
    customizationOptionIds: [],
    quantity,
    enabled: canCalculate,
  });

  function handleClose() {
    if (isAdding || submitLock.current) return;
    onClose();
  }

  async function handleOrder() {
    if (
      submitLock.current ||
      orderDisabled ||
      isStaffAccount ||
      loading ||
      error ||
      !details ||
      configurationUnavailable ||
      currentProduct.available !== true
    ) {
      return;
    }

    setOrderError("");

    if (canCustomize) {
      onCustomize(currentProduct);
      return;
    }

    if (!canCalculate || !isPriceReady) return;

    submitLock.current = true;

    try {
      const result = await onAddToCart(
        currentProduct,
        {
          productSizeId: selectedSizeId,
          quantity,
          specialInstructions,
        }
      );

      if (
        !result.success &&
        !result.redirected &&
        !result.cancelled
      ) {
        setOrderError(
          result.message ||
            "Unable to add this product to your cart."
        );
      }
    } catch {
      setOrderError("Unable to complete your request.");
    } finally {
      submitLock.current = false;
    }
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="product-details-title"
      onCancel={(event) => {
        event.preventDefault();
        handleClose();
      }}
      className="fixed inset-0 m-auto max-h-[90dvh]
        w-[calc(100%-2rem)] max-w-4xl
        overflow-y-auto rounded-3xl border
        border-border bg-soft-white p-0
        text-espresso shadow-premium
        backdrop:bg-espresso/70 backdrop:backdrop-blur-sm"
    >
      {/* Modal Header */}

      <div
        className="sticky top-0 z-20 flex
          items-center justify-between gap-4
          border-b border-border bg-soft-white
          px-5 py-4 md:px-7"
      >
        <div>
          <p className="text-[10px] uppercase tracking-[0.2em] text-coffee-light">
            Discover our menu
          </p>

          <h2
            id="product-details-title"
            className="mt-1 text-lg font-semibold"
          >
            Product Details
          </h2>
        </div>

        <button
          type="button"
          aria-label="Close product details"
          onClick={handleClose}
          disabled={isAdding}
          autoFocus
          className="flex h-10 w-10 items-center
            justify-center rounded-full bg-cream
            text-coffee hover:bg-espresso
            hover:text-white disabled:opacity-50"
        >
          <X size={20} />
        </button>
      </div>

      <div className="p-5 md:p-7">
        <div className="grid gap-6 md:grid-cols-2">

          {/* Product Image */}

          <div className="aspect-square overflow-hidden rounded-2xl bg-cream">
            {currentProduct.imageUrl && !imageFailed ? (
              <img
                src={currentProduct.imageUrl}
                alt={currentProduct.name}
                referrerPolicy="no-referrer"
                onError={() => setImageFailed(true)}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-coffee-light">
                <Coffee size={80} strokeWidth={1} />
              </div>
            )}
          </div>

          {/* Main Details */}

          <div className="flex flex-col justify-center">
            <p className="text-xs font-medium uppercase tracking-[0.2em] text-coffee-light">
              {currentProduct.categoryName}
            </p>

            <h3 className="mt-3 text-3xl font-semibold leading-tight md:text-4xl">
              {currentProduct.name}
            </h3>

            <p className="mt-4 text-sm leading-7 text-muted">
              {currentProduct.description ||
                "Freshly prepared with care."}
            </p>

            <div className="mt-5 flex flex-wrap gap-2">
              {currentProduct.featured && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-caramel/25 px-3 py-2 text-xs text-coffee">
                  <Star size={14} />
                  Signature
                </span>
              )}

              <span
                className={`inline-flex items-center
                  gap-1.5 rounded-full px-3 py-2 text-xs ${
                    currentProduct.available
                      ? "bg-sage/20 text-success"
                      : "bg-danger/10 text-danger"
                  }`}
              >
                {currentProduct.available ? (
                  <CheckCircle2 size={14} />
                ) : (
                  <Info size={14} />
                )}

                {currentProduct.available
                  ? "Available"
                  : "Currently unavailable"}
              </span>
            </div>

            <div className="mt-6">
              <p className="text-xs text-muted">
                Base price
              </p>

              <p className="mt-1 text-3xl font-semibold text-coffee">
                {formatMenuPrice(currentProduct.basePrice)}
              </p>
            </div>
          </div>
        </div>

        {/* Loading */}

        {loading && (
          <div
            role="status"
            className="mt-8 flex items-center justify-center
              gap-3 rounded-2xl bg-cream p-8 text-sm text-coffee"
          >
            <LoaderCircle size={22} className="animate-spin" />
            Loading product details...
          </div>
        )}

        {/* Error */}

        {error && (
          <div role="alert" className="mt-8 rounded-2xl bg-danger/10 p-5">
            <div className="flex items-center gap-2 text-sm text-danger">
              <AlertCircle size={19} />
              {error}
            </div>

            <button
              type="button"
              onClick={() =>
                setRetryKey((previous) => previous + 1)
              }
              className="mt-4 inline-flex items-center gap-2 text-xs font-semibold text-coffee"
            >
              <RefreshCw size={15} />
              Try Again
            </button>
          </div>
        )}

        {!loading && !error && details && (
          <>
            {/* Available Sizes */}

            {sizes.length > 0 && (
              <section className="mt-8">
                <div className="mb-4 flex items-center gap-2">
                  <Layers size={21} className="text-coffee" />

                  <h4 className="font-semibold">
                    {requiresCustomization
                      ? "Available Sizes"
                      : "Select Your Size"}
                  </h4>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  {sizes.map((size) => (
                    <button
                      key={size.id}
                      type="button"
                      disabled={
                        isAdding || requiresCustomization
                      }
                      aria-pressed={selectedSizeId === size.id}
                      onClick={() => {
                        setSelectedSizeId(size.id);
                        setOrderError("");
                      }}
                      className={`rounded-2xl border p-4 text-left transition ${
                        selectedSizeId === size.id
                          ? "border-caramel bg-caramel/10 ring-1 ring-caramel"
                          : "border-border bg-cream/40"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-semibold">
                          {size.name}
                        </p>

                        {size.defaultSize && (
                          <span className="rounded-full bg-caramel/25 px-2 py-1 text-[9px] text-coffee">
                            Default
                          </span>
                        )}
                      </div>

                      {size.volumeMl && (
                        <p className="mt-1 text-xs text-muted">
                          {size.volumeMl} ml
                        </p>
                      )}

                      <p className="mt-3 text-sm font-semibold text-coffee">
                        {formatMenuPrice(size.price)}
                      </p>
                    </button>
                  ))}
                </div>
              </section>
            )}

            {/* Customization Preview */}

            {groups.length > 0 && (
              <section className="mt-8">
                <div className="mb-4 flex items-center gap-2">
                  <SlidersHorizontal size={21} className="text-coffee" />

                  <h4 className="font-semibold">
                    Make It Your Own
                  </h4>
                </div>

                <p className="mb-5 text-xs leading-6 text-muted">
                  Explore the available options below.
                  Open the Coffee Builder to personalize
                  your drink.
                </p>

                <div className="space-y-4">
                  {groups.map((group) => {
                    const options = [...(group.options || [])]
                      .filter(
                        (option) =>
                          option.active !== false &&
                          option.available !== false
                      )
                      .sort(
                        (a, b) =>
                          (a.displayOrder ?? 0) -
                          (b.displayOrder ?? 0)
                      );

                    return (
                      <div
                        key={group.id}
                        className="rounded-2xl border border-border p-4"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h5 className="text-sm font-semibold">
                            {group.name}
                          </h5>

                          <span className="rounded-full bg-cream px-3 py-1.5 text-[10px] text-coffee">
                            {group.minSelections > 0
                              ? "Required"
                              : "Optional"}
                            {" · "}
                            {group.minSelections}–
                            {group.maxSelections}
                          </span>
                        </div>

                        {group.description && (
                          <p className="mt-2 text-xs leading-6 text-muted">
                            {group.description}
                          </p>
                        )}

                        <div className="mt-4 space-y-2">
                          {options.map((option) => (
                            <div
                              key={option.id}
                              className="flex items-center justify-between
                                gap-3 rounded-xl bg-cream/50 px-4 py-3"
                            >
                              <div>
                                <p className="text-xs font-medium">
                                  {option.name}
                                </p>

                                {option.defaultOption && (
                                  <p className="mt-1 text-[10px] text-success">
                                    Default option
                                  </p>
                                )}
                              </div>

                              <span className="shrink-0 text-xs font-semibold text-coffee">
                                {Number(option.additionalPrice) === 0
                                  ? "Included"
                                  : `+ ${formatMenuPrice(option.additionalPrice)}`}
                              </span>
                            </div>
                          ))}

                          {options.length === 0 && (
                            <p className="text-xs text-muted">
                              No options currently available.
                            </p>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            )}

            {/* Configuration Unavailable */}

            {configurationUnavailable && (
              <div className="mt-6 rounded-2xl border border-danger/20 bg-danger/5 p-4">
                <p className="text-xs leading-6 text-danger">
                  This product cannot currently be configured.
                  Please refresh the menu or choose another product.
                </p>
              </div>
            )}

            {/* Standard Product Configuration */}

            {!requiresCustomization &&
              !configurationUnavailable &&
              currentProduct.available &&
              !isStaffAccount && (
                <div className="mt-8 space-y-4">
                  {sizes.length === 0 && (
                    <div className="rounded-2xl bg-cream p-4 text-xs text-muted">
                      This product is served in its
                      standard preparation.
                    </div>
                  )}

                  <SpecialInstructions
                    value={specialInstructions}
                    onChange={(value) => {
                      setSpecialInstructions(value);
                      setOrderError("");
                    }}
                    disabled={isAdding}
                  />

                  <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border p-5">
                    <div>
                      <h4 className="text-sm font-semibold">
                        Quantity
                      </h4>

                      <p className="mt-1 text-xs text-muted">
                        How many would you like?
                      </p>
                    </div>

                    <QuantitySelector
                      quantity={quantity}
                      onChange={(value) => {
                        setQuantity(value);
                        setOrderError("");
                      }}
                      disabled={isAdding}
                    />
                  </div>

                  {/* Backend Calculated Price */}

                  <div
                    aria-live="polite"
                    className="rounded-2xl border border-border bg-cream p-5"
                  >
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <p className="text-xs text-muted">
                          Your total
                        </p>

                        <p className="mt-1 text-2xl font-semibold text-coffee">
                          {isPriceReady
                            ? formatMenuPrice(price.totalPrice)
                            : "—"}
                        </p>
                      </div>

                      {isCalculating && (
                        <LoaderCircle
                          size={22}
                          className="animate-spin text-coffee"
                        />
                      )}
                    </div>

                    {priceError && (
                      <div className="mt-3">
                        <p className="text-xs text-danger">
                          {priceError}
                        </p>

                        <button
                          type="button"
                          onClick={retryPrice}
                          className="mt-2 text-xs font-semibold text-coffee underline"
                        >
                          Retry Price Calculation
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              )}
          </>
        )}

        {/* Order Feedback */}

        {orderError && (
          <div
            role="alert"
            className="mt-5 rounded-xl bg-danger/10 p-4 text-xs text-danger"
          >
            {orderError}
          </div>
        )}

        {needsRefresh && (
          <div className="mt-5 rounded-xl border border-caramel/30 bg-cream p-4">
            <p className="text-xs text-coffee">
              Refresh your cart before placing another item.
            </p>

            <button
              type="button"
              onClick={onRefreshCart}
              className="btn-secondary mt-3"
            >
              <RefreshCw size={15} />
              Refresh Cart
            </button>
          </div>
        )}

        {/* Modal Actions */}

        <div className="mt-8 space-y-3 border-t border-border pt-5">
          <p className="text-xs leading-6 text-muted">
            {isStaffAccount
              ? "Online ordering is available for customers only."
              : canCustomize
                ? "Make your drink exactly the way you love it."
                : "Freshly prepared for your enjoyment."}
          </p>

          <MenuOrderButton
            product={currentProduct}
            customizable={canCustomize}
            isAuthenticated={isAuthenticated}
            isStaffAccount={isStaffAccount}
            isAdding={isAdding}
            disabled={
              loading ||
              Boolean(error) ||
              !details ||
              orderDisabled ||
              configurationUnavailable ||
              (!canCustomize &&
                (!canCalculate || !isPriceReady))
            }
            onClick={handleOrder}
          />

          <button
            type="button"
            onClick={handleClose}
            disabled={isAdding}
            className="btn-secondary w-full"
          >
            Continue Exploring
          </button>
        </div>
      </div>
    </dialog>
  );
}