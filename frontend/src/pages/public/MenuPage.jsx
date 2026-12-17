import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";

import {
  Coffee,
  SearchX,
  AlertCircle,
  RefreshCw,
  Sparkles,
  Heart,
  Tablet,
} from "lucide-react";

import useMenu from "../../hooks/useMenu";

import MenuHero from "../../components/menu/MenuHero";
import MenuCategoryBar from "../../components/menu/MenuCategoryBar";
import MenuFilters from "../../components/menu/MenuFilters";
import MenuProductCard from "../../components/menu/MenuProductCard";
import MenuProductSkeleton from "../../components/menu/MenuProductSkeleton";
import ProductDetailsModal from "../../components/menu/ProductDetailsModal";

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

  const {
    categories,
    products,
    customizableIds,
    loading,
    error,
    refresh,
  } = useMenu();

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

  const filteredProducts = useMemo(() => {
    const keyword = filters.search.trim().toLowerCase();

    const result = products.filter((product) => {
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

      return (
        matchesCategory &&
        (!keyword || searchableText.includes(keyword)) &&
        (!filters.availableOnly ||
          product.available === true) &&
        (!filters.featuredOnly ||
          product.featured === true) &&
        (!filters.customizableOnly ||
          customizableIds.has(product.id))
      );
    });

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
            <div className="mb-4 inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.2em] text-coffee">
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

          {/* In-store Ordering Information */}

          <div className="mb-8 flex items-start gap-4 rounded-2xl border border-coffee-light/20 bg-cream p-5 md:items-center">

            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-coffee text-cream">
              <Tablet size={23} />
            </div>

            <div>
              <h3 className="text-sm font-semibold text-espresso">
                Discover today. Enjoy in-store.
              </h3>

              <p className="mt-1 text-xs leading-6 text-coffee sm:text-sm">
                Explore our menu and discover your favourites.
                When you visit Brew & Bloom, use your smart
                table screen to customize your coffee and
                place your order.
              </p>
            </div>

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

          {/* Results Heading */}

          <div className="mb-6 mt-10 flex flex-wrap items-end justify-between gap-3">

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

            <button
              type="button"
              onClick={refresh}
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-full border border-border px-4 py-2.5 text-xs font-medium text-coffee hover:bg-cream disabled:opacity-50"
            >
              <RefreshCw
                size={14}
                className={loading ? "animate-spin" : ""}
              />
              Refresh Menu
            </button>

          </div>

          {/* Loading */}

          {loading && (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {Array.from({ length: 8 }, (_, index) => (
                <MenuProductSkeleton key={index} />
              ))}
            </div>
          )}

          {/* Error */}

          {!loading && error && (
            <div
              role="alert"
              className="rounded-3xl border border-danger/20 bg-cream px-6 py-16 text-center"
            >
              <AlertCircle
                size={42}
                className="mx-auto text-danger"
              />

              <h3 className="mt-5 text-xl font-semibold text-espresso">
                Unable to load our menu
              </h3>

              <p className="mt-3 text-sm text-muted">
                {typeof error === "string"
                  ? error
                  : "Please check your connection and try again."}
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
              <div className="rounded-3xl border border-border bg-cream px-6 py-16 text-center">

                <SearchX
                  size={46}
                  className="mx-auto text-coffee-light"
                />

                <h3 className="mt-5 text-xl font-semibold text-espresso">
                  No menu items found
                </h3>

                <p className="mt-3 text-sm text-muted">
                  Try another search or change your filters.
                </p>

                <button
                  type="button"
                  onClick={resetAll}
                  className="btn-primary mt-6"
                >
                  Explore All Items
                </button>

              </div>
            )}

          {/* Product Grid */}

          {!loading &&
            !error &&
            filteredProducts.length > 0 && (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">

                {filteredProducts.map((product) => (
                  <MenuProductCard
                    key={product.id}
                    product={product}
                    customizable={customizableIds.has(
                      product.id
                    )}
                    onViewDetails={setSelectedProduct}
                  />
                ))}

              </div>
            )}

          {/* Closing Note */}

          <div className="mt-14 rounded-3xl bg-cream p-8 text-center md:p-12">

            <Coffee
              size={36}
              className="mx-auto text-coffee"
            />

            <h3 className="mt-4 text-2xl font-semibold text-espresso">
              Made with love, served with happiness.
            </h3>

            <p className="mx-auto mt-3 max-w-xl text-sm leading-7 text-muted">
              Every cup and every bite is prepared with care.
              We look forward to welcoming you to Brew & Bloom.
            </p>

            <Heart
              size={19}
              className="mx-auto mt-5 text-caramel"
            />

          </div>

        </div>
      </section>

      {/* Read-only Product Details */}

      {selectedProduct && (
        <ProductDetailsModal
          key={selectedProduct.id}
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
        />
      )}
    </>
  );
}