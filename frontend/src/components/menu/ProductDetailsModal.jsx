import { useEffect, useRef, useState } from "react";

import {
  X,
  Coffee,
  Star,
  CheckCircle2,
  Info,
  LoaderCircle,
  AlertCircle,
  RefreshCw,
  Layers,
  SlidersHorizontal,
  Tablet,
} from "lucide-react";

import menuService from "../../services/menuService";

import { formatMenuPrice } from "./MenuProductCard";

export default function ProductDetailsModal({
  product,
  onClose,
}) {
  const dialogRef = useRef(null);

  const [details, setDetails] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryKey, setRetryKey] = useState(0);
  const [imageFailed, setImageFailed] = useState(false);

  /* ========================================
     MODAL LIFECYCLE
  ======================================== */

  useEffect(() => {
    const dialog = dialogRef.current;

    if (!dialog) return;

    const previousOverflow =
      document.body.style.overflow;

    if (!dialog.open) {
      dialog.showModal();
    }

    document.body.style.overflow = "hidden";

    return () => {
      if (dialog.open) {
        dialog.close();
      }

      document.body.style.overflow =
        previousOverflow;
    };
  }, []);

  /* ========================================
     LOAD PRODUCT DETAILS
  ======================================== */

  const productSlug = product.slug;

  useEffect(() => {
    const controller = new AbortController();

    async function loadDetails() {
      setLoading(true);
      setError("");
      setDetails(null);

      try {
        if (!productSlug) {
          throw new Error("Product information is unavailable.");
        }

        const data =
          await menuService.getProductDetails(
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

    loadDetails();

    return () => controller.abort();

  }, [productSlug, product.id, retryKey]);

  /* ========================================
     READ-ONLY PRODUCT INFORMATION
  ======================================== */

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

  const available = currentProduct.available === true;

  /* ========================================
     MODAL DESIGN
  ======================================== */

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="product-details-title"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      className="fixed inset-0 m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-4xl overflow-y-auto rounded-3xl border border-border bg-soft-white p-0 text-espresso shadow-premium backdrop:bg-espresso/70 backdrop:backdrop-blur-sm"
    >

      {/* Header */}

      <div className="sticky top-0 z-20 flex items-center justify-between gap-4 border-b border-border bg-soft-white px-5 py-4 md:px-7">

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
          onClick={onClose}
          autoFocus
          className="flex h-10 w-10 items-center justify-center rounded-full bg-cream text-coffee hover:bg-espresso hover:text-white"
        >
          <X size={20} />
        </button>

      </div>

      <div className="p-5 md:p-7">

        {/* Main Product Information */}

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

          {/* Product Description */}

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
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-xs ${
                  available
                    ? "bg-sage/20 text-success"
                    : "bg-danger/10 text-danger"
                }`}
              >
                {available ? (
                  <CheckCircle2 size={14} />
                ) : (
                  <Info size={14} />
                )}

                {available
                  ? "Available"
                  : "Currently unavailable"}
              </span>

            </div>

            <div className="mt-6">
              <p className="text-xs text-muted">
                Base price
              </p>

              <p className="mt-1 text-3xl font-semibold text-coffee">
                {formatMenuPrice(
                  currentProduct.basePrice
                )}
              </p>
            </div>

          </div>
        </div>

        {/* Loading State */}

        {loading && (
          <div
            role="status"
            className="mt-8 flex items-center justify-center gap-3 rounded-2xl bg-cream p-8 text-sm text-coffee"
          >
            <LoaderCircle
              size={22}
              className="animate-spin"
            />
            Loading product details...
          </div>
        )}

        {/* Error State */}

        {error && (
          <div
            role="alert"
            className="mt-8 rounded-2xl bg-danger/10 p-5"
          >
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

        {/* Additional Product Information */}

        {!loading && !error && details && (
          <>

            {/* Available Sizes */}

            {sizes.length > 0 && (
              <section className="mt-8">

                <div className="mb-4 flex items-center gap-2">
                  <Layers
                    size={21}
                    className="text-coffee"
                  />

                  <h4 className="font-semibold">
                    Available Sizes
                  </h4>
                </div>

                <div className="grid gap-3 sm:grid-cols-3">

                  {sizes.map((size) => (
                    <div
                      key={size.id}
                      className="rounded-2xl border border-border bg-cream p-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">

                        <h5 className="text-sm font-semibold text-espresso">
                          {size.name}
                        </h5>

                        {size.defaultSize && (
                          <span className="rounded-full bg-coffee/10 px-2 py-1 text-[10px] text-coffee">
                            Standard
                          </span>
                        )}

                      </div>

                      {size.description && (
                        <p className="mt-2 text-xs leading-5 text-muted">
                          {size.description}
                        </p>
                      )}

                      <p className="mt-3 text-base font-semibold text-coffee">
                        {formatMenuPrice(size.price)}
                      </p>

                    </div>
                  ))}

                </div>

              </section>
            )}

            {currentProduct.hasSizes &&
              sizes.length === 0 && (
                <div className="mt-6 rounded-xl bg-cream p-4 text-sm text-muted">
                  No sizes are currently available.
                </div>
              )}

            {/* Customization Information */}

            {groups.length > 0 && (
              <section className="mt-8">

                <div className="mb-2 flex items-center gap-2">
                  <SlidersHorizontal
                    size={21}
                    className="text-coffee"
                  />

                  <h4 className="font-semibold">
                    Make It Your Own
                  </h4>
                </div>

                <p className="mb-5 text-xs leading-6 text-muted">
                  Discover the customization options available
                  when ordering from your smart table in-store.
                </p>

                <div className="space-y-4">

                  {groups.map((group) => {
                    const options = [
                      ...(group.options ||
                        group.customizationOptions ||
                        []),
                    ]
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
                        className="rounded-2xl border border-border bg-cream p-5"
                      >

                        <h5 className="text-sm font-semibold text-espresso">
                          {group.name}
                        </h5>

                        {group.description && (
                          <p className="mt-1 text-xs leading-6 text-muted">
                            {group.description}
                          </p>
                        )}

                        <div className="mt-3 divide-y divide-coffee-light/15">

                          {options.map((option) => (
                            <div
                              key={option.id}
                              className="flex items-center justify-between gap-4 py-3"
                            >
                              <span className="text-sm text-coffee-dark">
                                {option.name}
                              </span>

                              <span className="shrink-0 text-xs font-medium text-coffee">
                                {option.additionalPrice == null
                                  ? "Price unavailable"
                                  : Number(
                                      option.additionalPrice
                                    ) === 0
                                    ? "Included"
                                    : `+ ${formatMenuPrice(
                                        option.additionalPrice
                                      )}`}
                              </span>
                            </div>
                          ))}

                          {options.length === 0 && (
                            <p className="py-3 text-xs text-muted">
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

          </>
        )}

        {/* In-store Ordering Notice */}

        <div className="mt-8 flex items-start gap-4 rounded-2xl bg-coffee-dark p-5 text-cream">

          <Tablet
            size={25}
            className="shrink-0 text-caramel"
          />

          <div>
            <h4 className="text-sm font-semibold text-soft-white">
              Enjoy the Smart Table Experience
            </h4>

            <p className="mt-2 text-xs leading-6 text-cream/80">
              Visit Brew & Bloom to customize your favourites
              and place orders directly from your table.
              Prices and availability may change.
            </p>
          </div>

        </div>

        {/* Close Action */}

        <div className="mt-6 border-t border-border pt-5">

          <button
            type="button"
            onClick={onClose}
            className="btn-secondary w-full"
          >
            Continue Exploring
          </button>

        </div>

      </div>

    </dialog>
  );
}