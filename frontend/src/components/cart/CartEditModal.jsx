import {
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import {
  AlertCircle,
  Check,
  Coffee,
  LoaderCircle,
  Minus,
  Plus,
  RefreshCw,
  Save,
  X,
} from "lucide-react";

import menuService from "../../services/menuService";
import useCoffeePrice from "../../hooks/useCoffeePrice";

import {
  formatCartPrice,
  getCartErrorMessage,
} from "../../utils/cartUtils";

export default function CartEditModal({
  item,
  isSaving = false,
  needsRefresh = false,
  onSave,
  onClose,
}) {
  const dialogRef = useRef(null);

  const [details, setDetails] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [saveError, setSaveError] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  const [selectedSizeId, setSelectedSizeId] =
    useState(item.productSizeId || null);

  const [selectedOptions, setSelectedOptions] =
    useState({});

  const [quantity, setQuantity] =
    useState(item.quantity);

  const [
    specialInstructions,
    setSpecialInstructions,
  ] = useState(item.specialInstructions || "");

  useEffect(() => {
    const dialog = dialogRef.current;

    if (dialog && !dialog.open) {
      dialog.showModal();
    }

    return () => {
      if (dialog?.open) {
        dialog.close();
      }
    };
  }, []);

  // Load the latest product configuration.

  useEffect(() => {
    const controller = new AbortController();

    async function loadDetails() {
      setLoading(true);
      setLoadError("");
      setDetails(null);

      try {
        const response =
          await menuService.getProductDetails(
            item.productSlug,
            {
              signal: controller.signal,
            }
          );

        if (controller.signal.aborted) {
          return;
        }

        if (
          !response?.product ||
          response.product.id !== item.productId
        ) {
          throw new Error(
            "Product configuration could not be verified."
          );
        }

        if (!response.product.available) {
          throw new Error(
            "This product is currently unavailable."
          );
        }

        const availableSizes =
          response.sizes || [];

        const groups = (response.customizationGroups || [])
        .filter(
            (assignment) =>
            assignment.active &&
            assignment.customizationGroup?.active
        )
        .sort(
            (a, b) => a.displayOrder - b.displayOrder
        )
        .map((assignment) => ({
            ...assignment.customizationGroup,

            options: (
            assignment.customizationGroup.options || []
            )
            .filter(
                (option) =>
                option.active && option.available
            )
            .sort(
                (a, b) => a.displayOrder - b.displayOrder
            ),
        }));

        const existingOptionIds = new Set(
          item.customizationOptionIds || []
        );

        const initialSelections = {};

        for (const group of groups) {
          initialSelections[group.id] = (
            group.options || []
          )
            .filter((option) =>
              existingOptionIds.has(option.id)
            )
            .map((option) => option.id);
        }

        const existingSizeAvailable =
          availableSizes.some(
            (size) =>
              size.id === item.productSizeId
          );

        setSelectedSizeId(
          existingSizeAvailable
            ? item.productSizeId
            : null
        );

        setSelectedOptions(initialSelections);
        setDetails({
        ...response,
        customizationGroups: groups,
        });

      } catch (error) {
        if (controller.signal.aborted) {
          return;
        }

        setLoadError(
          getCartErrorMessage(
            error,
            error.message ||
              "Unable to load product options."
          )
        );

      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadDetails();

    return () => {
      controller.abort();
    };

  }, [item, retryCount]);

  const product = details?.product || null;
  const sizes = details?.sizes || [];
  const groups = details?.customizationGroups || [];

  const customizationOptionIds = useMemo(
    () => Object.values(selectedOptions).flat(),
    [selectedOptions]
  );

  // Validate the selected configuration.

  const validationErrors = [];

  if (product?.hasSizes && !selectedSizeId) {
    validationErrors.push(
      "Please select an available size."
    );
  }

  for (const group of groups) {
    const count =
      selectedOptions[group.id]?.length || 0;

    if (count < group.minSelections) {
      validationErrors.push(
        `Select at least ${group.minSelections} option(s) for ${group.name}.`
      );
    }

    if (count > group.maxSelections) {
      validationErrors.push(
        `Select a maximum of ${group.maxSelections} option(s) for ${group.name}.`
      );
    }
  }

  const isConfigurationValid = Boolean(
    product?.available &&
    !loading &&
    !loadError &&
    validationErrors.length === 0 &&
    Number.isInteger(quantity) &&
    quantity >= 1 &&
    quantity <= 20 &&
    customizationOptionIds.length <= 50 &&
    specialInstructions.length <= 500
  );

  // Use the existing backend price calculation hook.

  const {
    price,
    priceError,
    isCalculating,
    isPriceReady,
    retryPrice,
  } = useCoffeePrice({
    productId: product?.id || null,
    productSizeId: selectedSizeId,
    customizationOptionIds,
    quantity,
    enabled: isConfigurationValid,
  });

  function toggleOption(group, optionId) {
    if (isSaving) return;

    setSaveError("");

    setSelectedOptions((previous) => {
      const current =
        previous[group.id] || [];

      if (current.includes(optionId)) {
        return {
          ...previous,
          [group.id]: current.filter(
            (id) => id !== optionId
          ),
        };
      }

      if (group.maxSelections === 1) {
        return {
          ...previous,
          [group.id]: [optionId],
        };
      }

      if (
        current.length >= group.maxSelections
      ) {
        return previous;
      }

      return {
        ...previous,
        [group.id]: [
          ...current,
          optionId,
        ],
      };
    });
  }

  async function handleSave(event) {
    event.preventDefault();

    if (
      !isConfigurationValid ||
      !isPriceReady ||
      isSaving ||
      needsRefresh
    ) {
      return;
    }

    setSaveError("");

    const payload = {
      productId: item.productId,

      productSizeId:
        selectedSizeId || null,

      customizationOptionIds,

      quantity,

      specialInstructions:
        specialInstructions.trim() || null,
    };

    const result = await onSave(
      item.id,
      payload
    );

    if (
      !result.success &&
      !result.cancelled
    ) {
      setSaveError(
        result.message ||
          "Unable to update this item."
      );
    }
  }

  function handleCancel(event) {
    event.preventDefault();

    if (!isSaving) {
      onClose();
    }
  }

  return (
    <dialog
      ref={dialogRef}
      onCancel={handleCancel}
      aria-labelledby="cart-edit-title"
      className="fixed inset-0 m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-2xl overflow-y-auto rounded-3xl border border-border bg-soft-white p-0 text-espresso shadow-premium backdrop:bg-espresso/60 backdrop:backdrop-blur-sm"
    >

      {/* Modal header */}

      <header className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-border bg-soft-white p-5 md:p-6">

        <div className="flex items-center gap-3">

          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-cream text-coffee">

            <Coffee size={22} />

          </div>

          <div>

            <h2
              id="cart-edit-title"
              className="text-lg font-semibold text-espresso"
            >
              Edit Your Item
            </h2>

            <p className="mt-1 text-xs text-muted">
              {item.productName}
            </p>

          </div>

        </div>

        <button
          type="button"
          aria-label="Close edit dialog"
          disabled={isSaving}
          onClick={onClose}
          className="rounded-full p-2 text-muted hover:bg-cream disabled:opacity-40"
        >

          <X size={22} />

        </button>

      </header>

      {loading ? (

        <div className="flex min-h-56 flex-col items-center justify-center p-8">

          <LoaderCircle
            size={32}
            className="animate-spin text-coffee"
          />

          <p className="mt-4 text-sm text-muted">
            Loading current product options...
          </p>

        </div>

      ) : loadError ? (

        <div className="p-8 text-center">

          <AlertCircle
            size={36}
            className="mx-auto text-danger"
          />

          <p
            role="alert"
            className="mt-4 text-sm text-danger"
          >
            {loadError}
          </p>

          <button
            type="button"
            onClick={() =>
              setRetryCount((value) => value + 1)
            }
            className="btn-secondary mt-5"
          >

            <RefreshCw size={16} />

            Try Again

          </button>

          <p className="mt-4 text-xs text-muted">

            If the product is no longer available,
            remove it from your cart.

          </p>

        </div>

      ) : (

        <form onSubmit={handleSave}>

          <fieldset
            disabled={isSaving || needsRefresh}
            className="space-y-6 p-5 disabled:opacity-60 md:p-6"
          >

            {/* Size selection */}

            {sizes.length > 0 && (

              <section>

                <h3 className="text-sm font-semibold text-espresso">
                  Choose Your Size
                </h3>

                <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">

                  {sizes.map((size) => {

                    const selected =
                      selectedSizeId === size.id;

                    return (

                      <button
                        key={size.id}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => {
                          setSaveError("");
                          setSelectedSizeId(size.id);
                        }}
                        className={`rounded-2xl border p-4 text-left transition ${
                          selected
                            ? "border-coffee bg-cream"
                            : "border-border bg-soft-white hover:border-caramel"
                        }`}
                      >

                        <div className="flex items-center justify-between gap-2">

                          <span className="text-sm font-semibold text-espresso">
                            {size.name}
                          </span>

                          {selected && (

                            <Check
                              size={16}
                              className="text-success"
                            />

                          )}

                        </div>

                        {size.volumeMl && (

                          <p className="mt-1 text-xs text-muted">
                            {size.volumeMl} ml
                          </p>

                        )}

                        <p className="mt-2 text-xs font-medium text-coffee">

                          {formatCartPrice(size.price)}

                        </p>

                      </button>

                    );

                  })}

                </div>

              </section>

            )}

            {/* Dynamic customization groups */}

            {groups.map((group) => {

              const selected =
                selectedOptions[group.id] || [];

              return (

                <section key={group.id}>

                  <div className="flex flex-wrap items-center justify-between gap-2">

                    <h3 className="text-sm font-semibold text-espresso">

                      {group.name}

                    </h3>

                    <span className="text-xs text-muted">

                      {selected.length} / {group.maxSelections}

                      {group.minSelections > 0
                        ? " · Required"
                        : " · Optional"}

                    </span>

                  </div>

                  <div className="mt-3 grid gap-2 sm:grid-cols-2">

                    {(group.options || []).map(
                      (option) => {

                        const checked =
                          selected.includes(option.id);

                        const limitReached =
                          !checked &&
                          group.maxSelections !== 1 &&
                          selected.length >=
                            group.maxSelections;

                        return (

                          <button
                            key={option.id}
                            type="button"
                            aria-pressed={checked}
                            disabled={limitReached}
                            onClick={() =>
                              toggleOption(
                                group,
                                option.id
                              )
                            }
                            className={`flex items-center justify-between gap-3 rounded-xl border p-3 text-left transition disabled:opacity-40 ${
                              checked
                                ? "border-coffee bg-cream"
                                : "border-border hover:border-caramel"
                            }`}
                          >

                            <div>

                              <p className="text-xs font-medium text-espresso">

                                {option.name}

                              </p>

                              <p className="mt-1 text-[10px] text-muted">

                                {Number(
                                  option.additionalPrice
                                ) === 0
                                  ? "Included"
                                  : `+ ${formatCartPrice(
                                      option.additionalPrice
                                    )}`}

                              </p>

                            </div>

                            <div
                              className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                                checked
                                  ? "border-coffee bg-coffee text-white"
                                  : "border-border"
                              }`}
                            >

                              {checked && (

                                <Check size={12} />

                              )}

                            </div>

                          </button>

                        );

                      }
                    )}

                  </div>

                </section>

              );

            })}

            {/* Quantity */}

            <section className="flex items-center justify-between gap-4 border-t border-border pt-5">

              <div>

                <h3 className="text-sm font-semibold text-espresso">
                  Quantity
                </h3>

                <p className="mt-1 text-xs text-muted">
                  Maximum 20 per cart item
                </p>

              </div>

              <div className="flex items-center rounded-full border border-border bg-cream/40">

                <button
                  type="button"
                  aria-label="Decrease quantity"
                  disabled={quantity <= 1}
                  onClick={() =>
                    setQuantity((value) => value - 1)
                  }
                  className="flex h-10 w-10 items-center justify-center text-coffee disabled:opacity-30"
                >

                  <Minus size={16} />

                </button>

                <span className="min-w-8 text-center text-sm font-semibold text-espresso">

                  {quantity}

                </span>

                <button
                  type="button"
                  aria-label="Increase quantity"
                  disabled={quantity >= 20}
                  onClick={() =>
                    setQuantity((value) => value + 1)
                  }
                  className="flex h-10 w-10 items-center justify-center text-coffee disabled:opacity-30"
                >

                  <Plus size={16} />

                </button>

              </div>

            </section>

            {/* Special instructions */}

            <section>

              <label
                htmlFor="edit-cart-instructions"
                className="text-sm font-semibold text-espresso"
              >

                Special Instructions

              </label>

              <textarea
                id="edit-cart-instructions"
                rows={3}
                maxLength={500}
                value={specialInstructions}
                onChange={(event) =>
                  setSpecialInstructions(
                    event.target.value
                  )
                }
                placeholder="Anything we should know?"
                className="input-field mt-3 resize-y"
              />

              <p className="mt-1 text-right text-xs text-muted">

                {specialInstructions.length}/500

              </p>

            </section>

          </fieldset>

          {/* Validation and price */}

          <div className="space-y-4 border-t border-border p-5 md:p-6">

            {validationErrors.length > 0 && (

              <div
                role="alert"
                className="space-y-1 rounded-xl bg-danger/5 p-3 text-xs text-danger"
              >

                {validationErrors.map(
                  (message, index) => (

                    <p key={`${index}-${message}`}>
                      {message}
                    </p>

                  )
                )}

              </div>

            )}

            {priceError && (

              <div
                role="alert"
                className="rounded-xl bg-danger/5 p-3 text-xs text-danger"
              >

                <p>{priceError}</p>

                <button
                  type="button"
                  onClick={retryPrice}
                  className="mt-2 font-semibold text-coffee underline"
                >
                  Retry Price Calculation
                </button>

              </div>

            )}

            {(saveError || needsRefresh) && (

              <p
                role="alert"
                className="rounded-xl bg-danger/5 p-3 text-xs text-danger"
              >

                {needsRefresh
                  ? "Close this dialog and refresh your cart before trying again."
                  : saveError}

              </p>

            )}

            <div
              aria-live="polite"
              className="flex items-center justify-between gap-4 rounded-2xl bg-espresso p-5 text-soft-white"
            >

              <div>

                <p className="text-xs text-caramel">
                  Updated Item Total
                </p>

                <p className="mt-2 text-xl font-semibold">

                  {isCalculating
                    ? "Calculating..."
                    : isPriceReady
                      ? formatCartPrice(price.totalPrice)
                      : "—"}

                </p>

              </div>

              {isCalculating && (

                <LoaderCircle
                  size={22}
                  className="animate-spin text-caramel"
                />

              )}

            </div>

            <div className="grid grid-cols-2 gap-3">

              <button
                type="button"
                disabled={isSaving}
                onClick={onClose}
                className="btn-secondary"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={
                  !isConfigurationValid ||
                  !isPriceReady ||
                  isSaving ||
                  needsRefresh
                }
                className="btn-primary disabled:cursor-not-allowed"
              >

                {isSaving ? (

                  <LoaderCircle
                    size={17}
                    className="animate-spin"
                  />

                ) : (

                  <Save size={17} />

                )}

                {isSaving
                  ? "Saving..."
                  : "Save Changes"}

              </button>

            </div>

          </div>

        </form>

      )}

    </dialog>
  );
}