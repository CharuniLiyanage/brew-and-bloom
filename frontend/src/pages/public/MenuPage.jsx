import { useMemo, useState } from "react";

import { useSearchParams } from "react-router-dom";

import {
  Coffee,
  SearchX,
  AlertCircle,
  RefreshCw,
  Sparkles,
  Heart,
  ShoppingBag,
} from "lucide-react";

import useMenu from "../../hooks/useMenu";
import useMenuOrdering from "../../hooks/useMenuOrdering";

import MenuHero from "../../components/menu/MenuHero";
import MenuCategoryBar from "../../components/menu/MenuCategoryBar";
import MenuFilters from "../../components/menu/MenuFilters";
import MenuProductCard from "../../components/menu/MenuProductCard";
import MenuProductSkeleton from "../../components/menu/MenuProductSkeleton";
import ProductDetailsModal from "../../components/menu/ProductDetailsModal";

import CartFeedback from "../../components/customize/CartFeedback";

const DEFAULT_FILTERS = {
  search: "",
  sort: "recommended",
  availableOnly: false,
  featuredOnly: false,
  customizableOnly: false,
};

export default function MenuPage() {
  const [searchParams, setSearchParams] =
    useSearchParams();

  const selectedCategory =
    searchParams.get("category") || "";

  const [filters, setFilters] = useState({
    ...DEFAULT_FILTERS,
  });

  const [selectedProduct, setSelectedProduct] =
    useState(null);

  const [localError, setLocalError] =
    useState("");

  const {
    categories,
    products,
    customizableIds,
    loading,
    error,
    refresh,
  } = useMenu();

  const ordering = useMenuOrdering();

  const selectedCategoryData = categories.find(
    (category) => category.slug === selectedCategory
  );

  const changeCategory = (slug) => {
    setSearchParams(
      (previous) => {
        const next = new URLSearchParams(previous);

        if (slug) {
          next.set("category", slug);
        } else {
          next.delete("category");
        }

        return next;
      },
      { replace: true }
    );
  };

  const resetFilters = () => {
    setFilters({ ...DEFAULT_FILTERS });
  };

  const resetAll = () => {
    resetFilters();
    changeCategory("");
  };

  function dismissFeedback() {
    setLocalError("");
    ordering.clearMessages();
  }

  function handleViewDetails(product) {
    dismissFeedback();
    setSelectedProduct(product);
  }

  async function handleOrder(product) {
    if (
      !product.available ||
      ordering.isStaffAccount ||
      ordering.busy ||
      ordering.needsRefresh
    ) {
      return;
    }

    dismissFeedback();

    // Customizable product: open Coffee Builder.

    if (customizableIds.has(product.id)) {
      ordering.openBuilder(product);
      return;
    }

    // Products requiring configuration:
    // inspect the latest product details first.

    if (product.hasSizes || product.customizable) {
      setSelectedProduct(product);
      return;
    }

    // Standard product: add quantity 1.

    try {
      const result = await ordering.addProduct(product);

      if (
        !result.success &&
        !result.redirected &&
        !result.cancelled
      ) {
        setLocalError(result.message || "");
      }
    } catch {
      setLocalError(
        "Unable to add the product. Please check your cart."
      );
    }
  }

  async function handleModalAdd(product, configuration) {
    dismissFeedback();

    try {
      const result = await ordering.addProduct(
        product,
        configuration
      );

      if (result.success) {
        setSelectedProduct(null);
      }

      return result;
    } catch {
      return {
        success: false,
        message: "Unable to add the product. Please check your cart.",
      };
    }
  }

  const filteredProducts = useMemo(() => {
    const keyword = filters.search.trim().toLowerCase();

    let result = products.filter((product) => {
      const matchesCategory =
        !selectedCategory ||
        product.categorySlug === selectedCategory;

      const searchableText = [
        product.name,
        product.description,
        product.categoryName,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      const matchesSearch =
        !keyword || searchableText.includes(keyword);

      const matchesAvailability =
        !filters.availableOnly ||
        product.available === true;

      const matchesFeatured =
        !filters.featuredOnly ||
        product.featured === true;

      const matchesCustomization =
        !filters.customizableOnly ||
        customizableIds.has(product.id);

      return (
        matchesCategory &&
        matchesSearch &&
        matchesAvailability &&
        matchesFeatured &&
        matchesCustomization
      );
    });

    result = [...result];

    switch (filters.sort) {
      case "price-low":
        result.sort(
          (a, b) =>
            Number(a.basePrice) - Number(b.basePrice)
        );
        break;

      case "price-high":
        result.sort(
          (a, b) =>
            Number(b.basePrice) - Number(a.basePrice)
        );
        break;

      case "name-asc":
        result.sort((a, b) =>
          a.name.localeCompare(b.name)
        );
        break;

      case "name-desc":
        result.sort((a, b) =>
          b.name.localeCompare(a.name)
        );
        break;

      default:
        result.sort(
          (a, b) =>
            Number(Boolean(b.available)) -
              Number(Boolean(a.available)) ||
            Number(Boolean(b.featured)) -
              Number(Boolean(a.featured)) ||
            a.name.localeCompare(b.name)
        );
    }

    return result;
  }, [
    products,
    filters,
    selectedCategory,
    customizableIds,
  ]);

  return (
    <>
      <MenuHero />

      <section
        id="menu-items"
        className="scroll-mt-28 bg-soft-white py-14 md:py-20"
      >
        <div className="section-container">

          {/* Section Introduction */}

          <div className="mb-10 text-center">
            <div
              className="mb-4 inline-flex items-center
                gap-2 text-xs font-medium uppercase
                tracking-[0.2em] text-coffee"
            >
              <Sparkles size={15} />
              Something for every mood
            </div>

            <h2 className="section-title">
              Find Your Perfect Sip
            </h2>

            <p className="section-description mx-auto mt-4 max-w-xl">
              Discover handcrafted coffees,
              refreshing beverages and delightful
              treats made for your everyday moments.
            </p>
          </div>

          {/* Dynamic Categories */}

          <MenuCategoryBar
            categories={categories}
            selectedCategory={selectedCategory}
            onSelect={changeCategory}
            loading={loading}
          />

          {/* Search and Filters */}

          <div className="mt-6">
            <MenuFilters
              filters={filters}
              onChange={setFilters}
              onReset={resetFilters}
            />
          </div>

          {/* Cart Feedback */}

          {ordering.isCustomer && (
            <div className="mt-6">
              <CartFeedback
                successMessage={ordering.successMessage}
                error={localError || ordering.error}
                needsRefresh={ordering.needsRefresh}
                isRefreshing={ordering.isLoading}
                onDismiss={dismissFeedback}
                onRefresh={ordering.refreshCart}
                onViewCart={ordering.viewCart}
              />
            </div>
          )}

          {ordering.isStaffAccount && (
            <div className="mt-6 rounded-2xl border border-border bg-cream p-4">
              <p className="text-xs leading-6 text-coffee">
                You can explore our menu. Online ordering
                is available for customer accounts only.
              </p>
            </div>
          )}

          {/* Results Heading */}

          <div
            className="mb-6 mt-10 flex flex-wrap
              items-end justify-between gap-3"
          >
            <div>
              <h2 className="text-2xl font-semibold text-espresso md:text-3xl">
                {selectedCategoryData?.name ||
                  (selectedCategory
                    ? "Selected Category"
                    : "Explore Our Favourites")}
              </h2>

              {selectedCategoryData?.description && (
                <p className="mt-2 max-w-xl text-xs leading-6 text-muted">
                  {selectedCategoryData.description}
                </p>
              )}

              {!loading && !error && (
                <p
                  aria-live="polite"
                  className="mt-2 text-xs text-muted"
                >
                  Showing {filteredProducts.length}{" "}
                  {filteredProducts.length === 1
                    ? "item"
                    : "items"}
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={refresh}
                disabled={loading}
                className="inline-flex items-center
                  gap-2 rounded-full border
                  border-border px-4 py-2.5
                  text-xs font-medium text-coffee
                  hover:bg-cream disabled:opacity-50"
              >
                <RefreshCw
                  size={14}
                  className={loading ? "animate-spin" : ""}
                />
                Refresh Menu
              </button>

              {ordering.isCustomer &&
                !ordering.needsRefresh &&
                ordering.cart?.totalQuantity > 0 && (
                  <button
                    type="button"
                    onClick={ordering.viewCart}
                    className="inline-flex items-center
                      gap-2 rounded-full bg-espresso
                      px-4 py-2.5 text-xs font-semibold
                      text-soft-white hover:bg-coffee"
                  >
                    <ShoppingBag size={15} />
                    View Cart ({ordering.cart.totalQuantity})
                  </button>
                )}
            </div>
          </div>

          {/* Loading State */}

          {loading && (
            <div
              role="status"
              aria-label="Loading menu"
              className="grid grid-cols-1 gap-5
                sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
            >
              {Array.from({ length: 8 }).map(
                (_, index) => (
                  <MenuProductSkeleton key={index} />
                )
              )}
            </div>
          )}

          {/* Error State */}

          {!loading && error && (
            <div
              role="alert"
              className="rounded-3xl border border-danger/20
                bg-danger/5 px-6 py-16 text-center"
            >
              <AlertCircle
                size={42}
                className="mx-auto text-danger"
              />

              <h3 className="mt-5 text-xl font-semibold text-espresso">
                Something went wrong
              </h3>

              <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-muted">
                {error}
              </p>

              <button
                type="button"
                onClick={refresh}
                className="btn-primary mt-6"
              >
                <RefreshCw size={16} />
                Try Again
              </button>
            </div>
          )}

          {/* Empty State */}

          {!loading &&
            !error &&
            filteredProducts.length === 0 && (
              <div
                className="rounded-3xl border
                  border-dashed border-border
                  bg-cream/40 px-6 py-20 text-center"
              >
                <div
                  className="mx-auto flex h-20 w-20
                    items-center justify-center
                    rounded-full bg-cream text-coffee"
                >
                  <SearchX size={35} strokeWidth={1.5} />
                </div>

                <h3 className="mt-5 text-xl font-semibold text-espresso">
                  No menu items found
                </h3>

                <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-muted">
                  Try a different search or clear your
                  filters to discover more favourites.
                </p>

                <button
                  type="button"
                  onClick={resetAll}
                  className="btn-secondary mt-6"
                >
                  Explore All Menu
                </button>
              </div>
            )}

          {/* Products Grid */}

          {!loading &&
            !error &&
            filteredProducts.length > 0 && (
              <div
                className="grid grid-cols-1 gap-5
                  sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
              >
                {filteredProducts.map((product) => (
                  <MenuProductCard
                    key={`${product.id}-${product.imageUrl}`}
                    product={product}
                    customizable={customizableIds.has(product.id)}
                    onViewDetails={handleViewDetails}
                    onOrder={handleOrder}
                    isAuthenticated={ordering.isAuthenticated}
                    isStaffAccount={ordering.isStaffAccount}
                    isAdding={
                      ordering.activeProductId === product.id
                    }
                    orderDisabled={
                      ordering.busy || ordering.needsRefresh
                    }
                  />
                ))}
              </div>
            )}
        </div>
      </section>

      {/* Closing Brand Section */}

      <section
        className="relative overflow-hidden
          bg-espresso py-16 text-center md:py-20"
      >
        <div
          className="pointer-events-none absolute
            -left-20 -top-20 h-72 w-72 rounded-full
            bg-caramel/10 blur-3xl"
        />

        <div
          className="pointer-events-none absolute
            -bottom-20 -right-20 h-72 w-72
            rounded-full bg-coffee/30 blur-3xl"
        />

        <div className="section-container relative">
          <Coffee
            size={38}
            strokeWidth={1.4}
            className="mx-auto text-caramel"
          />

          <h2 className="mt-5 text-3xl font-semibold text-soft-white md:text-4xl">
            Every Sip, a Little Happiness.
          </h2>

          <p className="mx-auto mt-4 max-w-lg text-sm leading-7 text-cream/70">
            Good coffee, comforting flavours and
            beautiful moments. There is always
            something special waiting for you.
          </p>

          <div className="mt-6 inline-flex items-center gap-2 text-xs text-caramel">
            <Heart size={15} />
            Made with love at Brew & Bloom
          </div>
        </div>
      </section>

      {/* Product Details Modal */}

      {selectedProduct && (
        <ProductDetailsModal
          key={selectedProduct.id}
          product={selectedProduct}
          customizable={
            customizableIds.has(selectedProduct.id)
          }
          isAuthenticated={ordering.isAuthenticated}
          isStaffAccount={ordering.isStaffAccount}
          isAdding={
            ordering.activeProductId === selectedProduct.id
          }
          orderDisabled={
            ordering.busy || ordering.needsRefresh
          }
          needsRefresh={ordering.needsRefresh}
          onRefreshCart={ordering.refreshCart}
          onCustomize={ordering.openBuilder}
          onAddToCart={handleModalAdd}
          onClose={() => setSelectedProduct(null)}
        />
      )}
    </>
  );
}