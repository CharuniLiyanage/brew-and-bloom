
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
import { formatMenuPrice } from "./MenuProductCard";

export default function ProductDetailsModal({
  product,
  onClose,
}) {
  const dialogRef = useRef(null);

  const [details, setDetails] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [imageFailed, setImageFailed] =
    useState(false);

  const [retryKey, setRetryKey] = useState(0);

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

    let active = true;

    const loadDetails = async () => {
      setLoading(true);
      setError("");
      setDetails(null);

      try {
        const data = await menuService.getProductDetails(
          productSlug,
          { signal: controller.signal }
        );

        if (
          !data?.product ||
          !Array.isArray(data.sizes) ||
          !Array.isArray(data.customizationGroups)
        ) {
          throw new Error("Invalid product response.");
        }

        if (active) {
          setDetails(data);
        }
      } catch (err) {
        if (!active || controller.signal.aborted) {
          return;
        }

        setError(
          err.response?.data?.message ||
            "Unable to load product details."
        );
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    if (productSlug) {
      loadDetails();
    }

    return () => {
      active = false;
      controller.abort();
    };
  }, [productSlug, retryKey]);

  const currentProduct = details?.product || product;

  const sizes = [...(details?.sizes || [])]
    .filter((size) => size.available !== false)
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

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="product-details-title"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      className="fixed inset-0 m-auto max-h-[90dvh]
        w-[calc(100%-2rem)] max-w-4xl
        overflow-y-auto rounded-3xl border
        border-border bg-soft-white p-0
        text-espresso shadow-premium
        backdrop:bg-espresso/70 backdrop:backdrop-blur-sm"
    >
      <div
        className="sticky top-0 z-20 flex
          items-center justify-between gap-4
          border-b border-border bg-soft-white
          px-5 py-4 md:px-7"
      >
        <div>
          <p
            className="text-[10px] uppercase
              tracking-[0.2em] text-coffee-light"
          >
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
          className="flex h-10 w-10 items-center
            justify-center rounded-full bg-cream
            text-coffee hover:bg-espresso
            hover:text-white"
        >
          <X size={20} />
        </button>
      </div>

      <div className="p-5 md:p-7">
        <div
          className="grid gap-6 md:grid-cols-2"
        >
          {/* Image */}
          <div
            className="aspect-square overflow-hidden
              rounded-2xl bg-cream"
          >
            {currentProduct.imageUrl && !imageFailed ? (
              <img
                src={currentProduct.imageUrl}
                alt={currentProduct.name}
                referrerPolicy="no-referrer"
                onError={() => setImageFailed(true)}
                className="h-full w-full object-cover"
              />
            ) : (
              <div
                className="flex h-full w-full
                  items-center justify-center
                  text-coffee-light"
              >
                <Coffee size={80} strokeWidth={1} />
              </div>
            )}
          </div>

          {/* Main Details */}
          <div className="flex flex-col justify-center">
            <p
              className="text-xs font-medium
                uppercase tracking-[0.2em]
                text-coffee-light"
            >
              {currentProduct.categoryName}
            </p>

            <h3
              className="mt-3 text-3xl font-semibold
                leading-tight md:text-4xl"
            >
              {currentProduct.name}
            </h3>

            <p
              className="mt-4 text-sm leading-7
                text-muted"
            >
              {currentProduct.description ||
                "Freshly prepared with care."}
            </p>

            <div className="mt-5 flex flex-wrap gap-2">
              {currentProduct.featured && (
                <span
                  className="inline-flex items-center
                    gap-1.5 rounded-full bg-caramel/25
                    px-3 py-2 text-xs text-coffee"
                >
                  <Star size={14} />
                  Signature
                </span>
              )}

              <span
                className={`inline-flex items-center
                  gap-1.5 rounded-full px-3 py-2
                  text-xs ${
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

              <p
                className="mt-1 text-3xl
                  font-semibold text-coffee"
              >
                {formatMenuPrice(currentProduct.basePrice)}
              </p>
            </div>
          </div>
        </div>

        {loading && (
          <div
            role="status"
            className="mt-8 flex items-center
              justify-center gap-3 rounded-2xl
              bg-cream p-8 text-sm text-coffee"
          >
            <LoaderCircle
              size={22}
              className="animate-spin"
            />
            Loading product details...
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="mt-8 rounded-2xl
              bg-danger/10 p-5"
          >
            <div
              className="flex items-center
                gap-2 text-sm text-danger"
            >
              <AlertCircle size={19} />
              {error}
            </div>

            <button
              type="button"
              onClick={() =>
                setRetryKey((previous) => previous + 1)
              }
              className="mt-4 inline-flex items-center
                gap-2 text-xs font-semibold text-coffee"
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
                <div
                  className="mb-4 flex items-center gap-2"
                >
                  <Layers
                    size={21}
                    className="text-coffee"
                  />

                  <h4 className="font-semibold">
                    Available Sizes
                  </h4>
                </div>

                <div
                  className="grid grid-cols-1 gap-3
                    sm:grid-cols-3"
                >
                  {sizes.map((size) => (
                    <div
                      key={size.id}
                      className={`rounded-2xl border
                        p-4 ${
                          size.defaultSize
                            ? "border-caramel bg-caramel/10"
                            : "border-border bg-cream/40"
                        }`}
                    >
                      <div
                        className="flex items-center
                          justify-between gap-2"
                      >
                        <p className="text-sm font-semibold">
                          {size.name}
                        </p>

                        {size.defaultSize && (
                          <span
                            className="rounded-full
                              bg-caramel/25 px-2 py-1
                              text-[9px] text-coffee"
                          >
                            Default
                          </span>
                        )}
                      </div>

                      {size.volumeMl && (
                        <p
                          className="mt-1 text-xs
                            text-muted"
                        >
                          {size.volumeMl} ml
                        </p>
                      )}

                      <p
                        className="mt-3 text-sm
                          font-semibold text-coffee"
                      >
                        {formatMenuPrice(size.price)}
                      </p>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Customization Groups */}
            {groups.length > 0 && (
              <section className="mt-8">
                <div
                  className="mb-4 flex items-center gap-2"
                >
                  <SlidersHorizontal
                    size={21}
                    className="text-coffee"
                  />

                  <h4 className="font-semibold">
                    Make It Your Own
                  </h4>
                </div>

                <p
                  className="mb-5 text-xs
                    leading-6 text-muted"
                >
                  Explore the available customization
                  options for this product.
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
                        className="rounded-2xl border
                          border-border p-4"
                      >
                        <div
                          className="flex flex-wrap
                            items-center justify-between
                            gap-2"
                        >
                          <h5 className="text-sm font-semibold">
                            {group.name}
                          </h5>

                          <span
                            className="rounded-full
                              bg-cream px-3 py-1.5
                              text-[10px] text-coffee"
                          >
                            {group.minSelections > 0
                              ? "Required"
                              : "Optional"}
                            {" · "}
                            {group.minSelections}–
                            {group.maxSelections}
                          </span>
                        </div>

                        {group.description && (
                          <p
                            className="mt-2 text-xs
                              leading-6 text-muted"
                          >
                            {group.description}
                          </p>
                        )}

                        <div className="mt-4 space-y-2">
                          {options.map((option) => (
                            <div
                              key={option.id}
                              className="flex items-center
                                justify-between gap-3
                                rounded-xl bg-cream/50
                                px-4 py-3"
                            >
                              <div>
                                <p className="text-xs font-medium">
                                  {option.name}
                                </p>

                                {option.defaultOption && (
                                  <p
                                    className="mt-1
                                      text-[10px] text-success"
                                  >
                                    Default option
                                  </p>
                                )}
                              </div>

                              <span
                                className="shrink-0
                                  text-xs font-semibold
                                  text-coffee"
                              >
                                {Number(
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

            {sizes.length === 0 &&
              groups.length === 0 &&
              currentProduct.available && (
                <div
                  className="mt-8 rounded-2xl
                    bg-cream p-4 text-xs text-muted"
                >
                  This product is served in its
                  standard preparation.
                </div>
              )}
          </>
        )}

        <div
          className="mt-8 flex flex-col gap-3
            border-t border-border pt-5
            sm:flex-row sm:items-center
            sm:justify-between"
        >
          <p
            className="max-w-sm text-xs
              leading-6 text-muted"
          >
            Online ordering and interactive
            customization will be available soon.
          </p>

          <button
            type="button"
            onClick={onClose}
            className="btn-primary"
          >
            Continue Exploring
          </button>
        </div>
      </div>
    </dialog>
  );
}
