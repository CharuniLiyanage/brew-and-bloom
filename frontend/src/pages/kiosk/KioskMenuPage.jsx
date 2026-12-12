import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
  Coffee,
  Search,
  SearchX,
  Sparkles,
  ShoppingBag,
  RefreshCw,
  AlertCircle,
  Loader2,
  ArrowRight,
  CheckCircle2,
  X,
} from "lucide-react";

import useMenu from "../../hooks/useMenu";
import useKioskCartStore from "../../store/kioskCartStore";
import useTableSessionStore from "../../store/tableSessionStore";

import menuService from "../../services/menuService";

import MenuProductSkeleton from "../../components/menu/MenuProductSkeleton";

function formatPrice(value) {
  return `LKR ${Number(value || 0).toLocaleString(
    "en-LK",
    {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }
  )}`;
}

function ProductImage({ product }) {
  const [failed, setFailed] = useState(false);

  if (!product.imageUrl || failed) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-[#E7D8C8]">
        <Coffee
          size={55}
          strokeWidth={1.3}
          className="text-[#6F4E37]/50"
        />
      </div>
    );
  }

  return (
    <img
      src={product.imageUrl}
      alt={product.name}
      loading="lazy"
      onError={() => setFailed(true)}
      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
    />
  );
}

export default function KioskMenuPage() {
  const navigate = useNavigate();

  const [category, setCategory] = useState("");
  const [search, setSearch] = useState("");
  const [featuredOnly, setFeaturedOnly] = useState(false);

  const [processingId, setProcessingId] = useState(null);
  const [localError, setLocalError] = useState("");

  const session = useTableSessionStore(
    (state) => state.session
  );

  const {
    categories,
    products,
    customizableIds,
    loading,
    error,
    refresh,
  } = useMenu();

  const cart = useKioskCartStore(
    (state) => state.cart
  );

  const cartLoading = useKioskCartStore(
    (state) => state.isLoading
  );

  const isMutating = useKioskCartStore(
    (state) => state.isMutating
  );

  const hasLoaded = useKioskCartStore(
    (state) => state.hasLoaded
  );

  const needsRefresh = useKioskCartStore(
    (state) => state.needsRefresh
  );

  const cartError = useKioskCartStore(
    (state) => state.error
  );

  const successMessage = useKioskCartStore(
    (state) => state.successMessage
  );

  const addItem = useKioskCartStore(
    (state) => state.addItem
  );

  const clearMessages = useKioskCartStore(
    (state) => state.clearMessages
  );

  const busy = Boolean(
    processingId || isMutating || cartLoading
  );

  function isCustomizable(product) {
    return (
      product.customizable === true ||
      (customizableIds instanceof Set
        ? customizableIds.has(product.id)
        : Array.isArray(customizableIds) &&
          customizableIds.includes(product.id))
    );
  }

  const filteredProducts = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    return products.filter((product) => {
      const matchesCategory =
        !category ||
        product.categorySlug === category ||
        product.category?.slug === category ||
        categories.some(
          (item) =>
            item.slug === category &&
            item.id === product.categoryId
        );

      const matchesSearch =
        !keyword ||
        [
          product.name,
          product.description,
          product.categoryName,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase()
          .includes(keyword);

      const matchesFeatured =
        !featuredOnly || product.featured;

      return (
        matchesCategory &&
        matchesSearch &&
        matchesFeatured
      );
    });
  }, [
    products,
    categories,
    category,
    search,
    featuredOnly,
  ]);

  function dismissFeedback() {
    setLocalError("");
    clearMessages();
  }

  function openCustomization(product) {
    dismissFeedback();

    navigate(
      `/kiosk/customize?product=${encodeURIComponent(
        product.slug
      )}`
    );
  }

  async function handleOrder(product) {
    if (
      !product.available ||
      busy ||
      needsRefresh ||
      !hasLoaded
    ) {
      return;
    }

    dismissFeedback();

    if (isCustomizable(product)) {
      openCustomization(product);
      return;
    }

    const originalSessionId =
      useTableSessionStore.getState().session?.id;

    setProcessingId(product.id);

    try {
      const details =
        await menuService.getProductDetails(
          product.slug
        );

      const currentSession =
        useTableSessionStore.getState().session;

      if (
        !originalSessionId ||
        currentSession?.id !== originalSessionId ||
        currentSession.status !== "ACTIVE"
      ) {
        return;
      }

      if (!details.available) {
        setLocalError(
          "This item is currently unavailable."
        );
        return;
      }

      const sizes = Array.isArray(details.sizes)
        ? details.sizes
        : Array.isArray(details.productSizes)
          ? details.productSizes
          : [];

      const groups = Array.isArray(
        details.customizationGroups
      )
        ? details.customizationGroups
        : [];

      if (
        sizes.length > 0 ||
        groups.length > 0
      ) {
        openCustomization(product);
        return;
      }

      const result = await addItem({
        productId: product.id,
        productSizeId: null,
        customizationOptionIds: [],
        quantity: 1,
        specialInstructions: "",
      });

      if (
        !result.success &&
        !result.cancelled &&
        result.message
      ) {
        setLocalError(result.message);
      }
    } catch (requestError) {
      setLocalError(
        requestError.response?.data?.message ||
          "Unable to add this item. Please try again."
      );
    } finally {
      setProcessingId(null);
    }
  }

  function resetFilters() {
    setCategory("");
    setSearch("");
    setFeaturedOnly(false);
  }

  const feedbackError = localError || cartError;

  return (
    <div className="space-y-8">

      {/* Welcome banner */}

      <section className="relative overflow-hidden rounded-[30px] bg-gradient-to-br from-[#2D1B14] via-[#4B3023] to-[#6F4E37] px-6 py-9 text-white md:px-10 md:py-12">

        <Coffee
          size={230}
          strokeWidth={0.7}
          className="pointer-events-none absolute -bottom-12 -right-8 rotate-[-15deg] text-white/5"
        />

        <div className="relative z-10 flex flex-wrap items-center justify-between gap-6">

          <div className="max-w-2xl">

            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#C68E58]/30 bg-[#C68E58]/10 px-4 py-2 text-xs font-medium uppercase tracking-widest text-[#E5B98E]">
              <Sparkles size={15} />
              Your Coffee Experience
            </div>

            <h2 className="text-3xl font-semibold leading-tight md:text-5xl">
              What would you like
              <span className="block text-[#E5B98E]">
                today?
              </span>
            </h2>

            <p className="mt-4 max-w-lg text-sm leading-relaxed text-white/70 md:text-base">
              Explore freshly brewed coffee,
              delicious treats and your favourite
              flavours, all from the comfort of
              your table.
            </p>

            <p className="mt-5 text-sm text-[#E5B98E]">
              Table {session?.tableNumber} ·{" "}
              {session?.guestCount}{" "}
              {session?.guestCount === 1
                ? "Guest"
                : "Guests"}
            </p>

          </div>

          <Link
            to="/kiosk/cart"
            className="flex min-h-14 items-center gap-3 rounded-2xl bg-[#C68E58] px-6 py-4 font-semibold text-[#2D1B14] transition hover:bg-[#E5B98E]"
          >
            <ShoppingBag size={22} />

            View Cart

            {hasLoaded &&
              !needsRefresh &&
              cart.totalQuantity > 0 && (
                <span className="rounded-full bg-[#2D1B14] px-2.5 py-1 text-xs text-white">
                  {cart.totalQuantity}
                </span>
              )}

            <ArrowRight size={18} />
          </Link>

        </div>
      </section>

      {/* Cart feedback */}

      {(feedbackError || successMessage) && (
        <div
          role={feedbackError ? "alert" : "status"}
          className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl border p-4 ${
            feedbackError
              ? "border-red-200 bg-red-50 text-red-800"
              : "border-green-200 bg-green-50 text-green-800"
          }`}
        >
          <div className="flex items-center gap-3">

            {feedbackError ? (
              <AlertCircle
                size={23}
                className="shrink-0"
              />
            ) : (
              <CheckCircle2
                size={23}
                className="shrink-0"
              />
            )}

            <p className="text-sm font-medium">
              {feedbackError || successMessage}
            </p>

          </div>

          <div className="flex items-center gap-3">

            {!feedbackError && (
              <Link
                to="/kiosk/cart"
                className="text-sm font-semibold underline"
              >
                View Cart
              </Link>
            )}

            <button
              type="button"
              onClick={dismissFeedback}
              aria-label="Dismiss message"
              className="flex h-10 w-10 items-center justify-center rounded-xl hover:bg-black/5"
            >
              <X size={20} />
            </button>

          </div>
        </div>
      )}

      {/* Search and filters */}

      <section className="space-y-5">

        <div className="flex flex-col gap-3 md:flex-row">

          <div className="relative flex-1">

            <Search
              size={22}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-[#A67B5B]"
            />

            <input
              type="search"
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
              placeholder="Find your favourite coffee or treat..."
              aria-label="Search menu"
              className="min-h-14 w-full rounded-2xl border border-[#6F4E37]/10 bg-[#FFFCF8] py-4 pl-12 pr-4 text-sm text-[#2D1B14] outline-none transition placeholder:text-[#A67B5B] focus:border-[#C68E58] focus:ring-2 focus:ring-[#C68E58]/15"
            />

          </div>

          <button
            type="button"
            aria-pressed={featuredOnly}
            onClick={() =>
              setFeaturedOnly((previous) => !previous)
            }
            className={`flex min-h-14 items-center justify-center gap-2 rounded-2xl border px-6 text-sm font-medium transition ${
              featuredOnly
                ? "border-[#6F4E37] bg-[#6F4E37] text-white"
                : "border-[#6F4E37]/10 bg-[#FFFCF8] text-[#6F4E37]"
            }`}
          >
            <Sparkles size={19} />
            Signature Picks
          </button>

          <button
            type="button"
            disabled={loading || busy}
            onClick={() => refresh()}
            aria-label="Refresh menu"
            className="flex min-h-14 items-center justify-center gap-2 rounded-2xl border border-[#6F4E37]/10 bg-[#FFFCF8] px-5 text-[#6F4E37] disabled:opacity-50"
          >
            <RefreshCw
              size={20}
              className={loading ? "animate-spin" : ""}
            />
          </button>

        </div>

        {/* Category buttons */}

        <div className="flex gap-3 overflow-x-auto pb-2">

          <button
            type="button"
            aria-pressed={!category}
            onClick={() => setCategory("")}
            className={`min-h-12 shrink-0 rounded-full px-6 text-sm font-medium transition ${
              !category
                ? "bg-[#6F4E37] text-white shadow-md"
                : "bg-[#FFFCF8] text-[#6F4E37] hover:bg-[#E7D8C8]"
            }`}
          >
            All Items
          </button>

          {categories.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={category === item.slug}
              onClick={() => setCategory(item.slug)}
              className={`min-h-12 shrink-0 rounded-full px-6 text-sm font-medium transition ${
                category === item.slug
                  ? "bg-[#6F4E37] text-white shadow-md"
                  : "bg-[#FFFCF8] text-[#6F4E37] hover:bg-[#E7D8C8]"
              }`}
            >
              {item.name}
            </button>
          ))}

        </div>
      </section>

      {/* Product section heading */}

      <div className="flex flex-wrap items-end justify-between gap-3">

        <div>
          <p className="mb-1 text-xs font-semibold uppercase tracking-[0.2em] text-[#A67B5B]">
            Freshly made for you
          </p>

          <h2 className="text-2xl font-semibold text-[#2D1B14] md:text-3xl">
            {categories.find(
              (item) => item.slug === category
            )?.name || "Explore Our Menu"}
          </h2>
        </div>

        {!loading && !error && (
          <p className="text-sm text-[#6F4E37]">
            {filteredProducts.length} items
          </p>
        )}

      </div>

      {/* Loading */}

      {loading && (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 8 }, (_, index) => (
            <MenuProductSkeleton key={index} />
          ))}
        </div>
      )}

      {/* Error */}

      {!loading && error && (
        <div className="rounded-3xl bg-[#FFFCF8] p-10 text-center">

          <AlertCircle
            size={45}
            className="mx-auto mb-4 text-[#C68E58]"
          />

          <h3 className="text-xl font-semibold">
            Unable to load the menu
          </h3>

          <p className="mt-3 text-sm text-[#6F4E37]">
            {error}
          </p>

          <button
            type="button"
            onClick={() => refresh()}
            className="mt-6 inline-flex min-h-12 items-center gap-2 rounded-xl bg-[#6F4E37] px-6 py-3 text-white"
          >
            <RefreshCw size={18} />
            Try Again
          </button>

        </div>
      )}

      {/* Empty results */}

      {!loading &&
        !error &&
        filteredProducts.length === 0 && (
          <div className="rounded-3xl bg-[#FFFCF8] p-12 text-center">

            <SearchX
              size={50}
              className="mx-auto mb-4 text-[#A67B5B]"
            />

            <h3 className="text-xl font-semibold">
              No items found
            </h3>

            <p className="mt-3 text-sm text-[#6F4E37]">
              Try another search or explore a
              different category.
            </p>

            <button
              type="button"
              onClick={resetFilters}
              className="mt-6 rounded-xl bg-[#6F4E37] px-6 py-3 font-medium text-white"
            >
              Show All Items
            </button>

          </div>
        )}

      {/* Product grid */}

      {!loading &&
        !error &&
        filteredProducts.length > 0 && (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">

            {filteredProducts.map((product) => {
              const customizable =
                isCustomizable(product);

              const processing =
                processingId === product.id;

              return (
                <article
                  key={product.id}
                  className="group flex flex-col overflow-hidden rounded-[26px] border border-[#6F4E37]/5 bg-[#FFFCF8] shadow-sm transition hover:shadow-lg"
                >

                  {/* Product image */}

                  <div className="relative aspect-[4/3] overflow-hidden">

                    <ProductImage
                      key={product.imageUrl}
                      product={product}
                    />

                    {product.featured && (
                      <span className="absolute left-3 top-3 flex items-center gap-1.5 rounded-full bg-[#2D1B14]/90 px-3 py-2 text-xs font-medium text-[#E5B98E]">
                        <Sparkles size={13} />
                        Signature
                      </span>
                    )}

                    {!product.available && (
                      <div className="absolute inset-0 flex items-center justify-center bg-black/45">

                        <span className="rounded-full bg-[#2D1B14] px-5 py-2 text-sm font-medium text-white">
                          Sold Out
                        </span>

                      </div>
                    )}

                  </div>

                  {/* Product information */}

                  <div className="flex flex-1 flex-col p-5">

                    <p className="mb-2 text-[11px] font-medium uppercase tracking-widest text-[#A67B5B]">
                      {product.categoryName ||
                        product.category?.name ||
                        "Brew & Bloom"}
                    </p>

                    <h3 className="text-lg font-semibold text-[#2D1B14]">
                      {product.name}
                    </h3>

                    <p className="mt-2 line-clamp-3 min-h-[60px] text-xs leading-relaxed text-[#6F4E37]">
                      {product.description ||
                        "Freshly prepared with care."}
                    </p>

                    <div className="mt-auto pt-4">

                      <p className="text-xs text-[#A67B5B]">
                        {customizable
                          ? "Starting from"
                          : "Price"}
                      </p>

                      <p className="mt-1 text-xl font-semibold text-[#6F4E37]">
                        {formatPrice(
                          product.basePrice
                        )}
                      </p>

                      <button
                        type="button"
                        disabled={
                          !product.available ||
                          busy ||
                          needsRefresh ||
                          !hasLoaded
                        }
                        onClick={() =>
                          handleOrder(product)
                        }
                        className={`mt-5 flex min-h-13 w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-45 ${
                          customizable
                            ? "bg-[#C68E58] text-[#2D1B14] hover:bg-[#E5B98E]"
                            : "bg-[#6F4E37] text-white hover:bg-[#4B3023]"
                        }`}
                      >
                        {processing ? (
                          <Loader2
                            size={19}
                            className="animate-spin"
                          />
                        ) : customizable ? (
                          <Sparkles size={19} />
                        ) : (
                          <ShoppingBag size={19} />
                        )}

                        {!product.available
                          ? "Unavailable"
                          : processing
                            ? "Please wait..."
                            : customizable
                              ? "Customize Coffee"
                              : "Add to Cart"}
                      </button>

                    </div>
                  </div>
                </article>
              );
            })}

          </div>
        )}

      {/* Footer message */}

      <div className="flex items-center justify-center gap-2 py-6 text-center text-sm text-[#A67B5B]">
        <Coffee size={19} />
        Made with love, served with happiness.
      </div>

    </div>
  );
}