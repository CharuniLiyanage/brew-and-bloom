
import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  Coffee,
  Plus,
  Pencil,
  Search,
  RefreshCw,
  Power,
  Star,
  SlidersHorizontal,
  CheckCircle2,
  X,
} from "lucide-react";

import AdminPageHeader from "../../components/admin/AdminPageHeader";
import AdminStatCard from "../../components/admin/AdminStatCard";
import AdminEntityForm from "../../components/admin/AdminEntityForm";

import ProductConfiguration from "../../components/admin/products/ProductConfiguration";

import {
  ActionButton,
  StatusPill,
  EntityImage,
  LoadingState,
  EmptyState,
  ErrorBanner,
  ConfirmAction,
  formatPrice,
  errorMessage,
  nameField,
  descriptionField,
  imageField,
  priceField,
  activeField,
  availableField,
} from "../../components/admin/AdminManagementUI";

import {
  categoryService,
} from "../../services/adminMenuService";

import {
  productService,
} from "../../services/adminProductService";

export default function AdminProductsPage() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);

  const [loading, setLoading] = useState(true);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const [editor, setEditor] = useState(null);
  const [configurationId, setConfigurationId] = useState(null);
  const [confirmation, setConfirmation] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const [productData, categoryData] =
        await Promise.all([
          productService.getAll(),
          categoryService.getAll(),
        ]);

      setProducts(productData);
      setCategories(categoryData);
      setLoaded(true);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (!notice) return;

    const timer = setTimeout(
      () => setNotice(""),
      4500
    );

    return () => clearTimeout(timer);
  }, [notice]);

  const categoryMap = useMemo(
    () =>
      Object.fromEntries(
        categories.map((category) => [
          category.id,
          category,
        ])
      ),
    [categories]
  );

  const isVisible = (product) =>
    product.active &&
    Boolean(categoryMap[product.categoryId]?.active);

  const availableCount = products.filter(
    (product) => isVisible(product) && product.available
  ).length;

  const featuredCount = products.filter(
    (product) =>
      isVisible(product) &&
      product.available &&
      product.featured
  ).length;

  const customizableCount = products.filter(
    (product) => product.customizable
  ).length;

  const filtered = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    return products
      .filter((product) => {
        const matchesSearch = [
          product.name,
          product.slug,
          product.description,
          product.categoryName,
        ].some((value) =>
          String(value || "")
            .toLowerCase()
            .includes(keyword)
        );

        const matchesCategory =
          !categoryFilter ||
          product.categoryId === categoryFilter;

        const matchesStatus =
          statusFilter === "all" ||
          (statusFilter === "active" && product.active) ||
          (statusFilter === "inactive" && !product.active) ||
          (statusFilter === "available" && product.available) ||
          (statusFilter === "unavailable" && !product.available) ||
          (statusFilter === "featured" && product.featured) ||
          (statusFilter === "customizable" && product.customizable);

        return (
          matchesSearch &&
          matchesCategory &&
          matchesStatus
        );
      })
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [products, search, categoryFilter, statusFilter]);

  const fields = [
    {
      name: "categoryId",
      label: "Category",
      type: "select",
      required: true,
      fullWidth: true,
      options: categories
        .filter(
          (category) =>
            category.active ||
            category.id === editor?.record?.categoryId
        )
        .map((category) => ({
          value: category.id,
          label: category.name +
            (category.active ? "" : " (Inactive)"),
        })),
    },
    nameField(150),
    descriptionField(3000),
    priceField("basePrice", "Base Price (LKR)"),
    imageField,
    activeField,
    availableField,
    {
      name: "featured",
      label: "Featured Product",
      type: "checkbox",
      defaultValue: false,
      help: "Highlight this product on the public menu.",
    },
  ];

  const saveProduct = async (payload) => {
    if (editor.record) {
      await productService.update(
        editor.record.id,
        payload
      );

      setNotice("Product updated successfully.");
    } else {
      await productService.create(payload);

      setSearch("");
      setCategoryFilter("");
      setStatusFilter("all");
      setNotice("Product created successfully.");
    }

    await load();
  };

  const ask = (message, action) => {
    setConfirmation({ message, action });
  };

  const configuredProduct = products.find(
    (product) => product.id === configurationId
  );

  const disabled =
    loading || Boolean(editor) || Boolean(confirmation);

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Products"
        eyebrow="Menu Management"
        description="Manage menu products, prices, availability and customization."
        icon={Coffee}
        actionLabel="Add Product"
        actionIcon={Plus}
        actionDisabled={disabled || !loaded}
        onAction={() =>
          setEditor({ record: null })
        }
      >
        <ActionButton
          icon={RefreshCw}
          onClick={load}
          disabled={disabled}
        >
          Refresh
        </ActionButton>
      </AdminPageHeader>

      {notice && (
        <div
          role="status"
          className="flex items-center gap-3
            rounded-xl bg-sage/20 p-4
            text-xs text-success"
        >
          <CheckCircle2 size={19} />

          <p className="flex-1">{notice}</p>

          <button
            type="button"
            aria-label="Dismiss message"
            onClick={() => setNotice("")}
          >
            <X size={17} />
          </button>
        </div>
      )}

      <ErrorBanner message={error} onRetry={load} />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          {
            title: "Total Products",
            value: products.length,
            icon: Coffee,
            variant: "coffee",
            description: "All registered products",
          },
          {
            title: "Available",
            value: availableCount,
            icon: CheckCircle2,
            variant: "sage",
            description: "Active and marked available",
          },
          {
            title: "Customizable",
            value: customizableCount,
            icon: SlidersHorizontal,
            variant: "caramel",
            description: "Products with configured groups",
          },
          {
            title: "Featured",
            value: featuredCount,
            icon: Star,
            variant: "coffee",
            description: "Visible featured products",
          },
        ].map((stat) => (
          <AdminStatCard
            key={stat.title}
            {...stat}
            value={loaded ? stat.value : null}
            loading={loading && !loaded}
          />
        ))}
      </div>

      {/* Product Configuration */}

      {configuredProduct && (
        <div className="space-y-3">
          <div className="flex justify-end">
            <ActionButton
              icon={X}
              onClick={() => setConfigurationId(null)}
            >
              Close Configuration
            </ActionButton>
          </div>

          <ProductConfiguration
            key={configuredProduct.id}
            product={configuredProduct}
            onChanged={load}
          />
        </div>
      )}

      {/* Filters */}

      <div
        className="flex flex-col gap-3 rounded-2xl
          border border-border bg-soft-white
          p-4 xl:flex-row"
      >
        <div className="relative flex-1">
          <Search
            size={18}
            className="absolute left-4 top-1/2
              -translate-y-1/2 text-coffee-light"
          />

          <input
            type="search"
            aria-label="Search products"
            placeholder="Search products..."
            value={search}
            onChange={(event) =>
              setSearch(event.target.value)
            }
            className="input-field pl-11"
          />
        </div>

        <select
          aria-label="Filter by category"
          value={categoryFilter}
          onChange={(event) =>
            setCategoryFilter(event.target.value)
          }
          className="input-field xl:w-52"
        >
          <option value="">All categories</option>

          {categories.map((category) => (
            <option
              key={category.id}
              value={category.id}
            >
              {category.name}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by product status"
          value={statusFilter}
          onChange={(event) =>
            setStatusFilter(event.target.value)
          }
          className="input-field xl:w-44"
        >
          <option value="all">All statuses</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
          <option value="available">Available</option>
          <option value="unavailable">Unavailable</option>
          <option value="featured">Featured</option>
          <option value="customizable">Customizable</option>
        </select>
      </div>

      {/* Product Listing */}

      {loading && !loaded ? (
        <LoadingState />
      ) : !loaded ? (
        <EmptyState
          title="Product data unavailable"
          description="Check the backend connection and retry."
        />
      ) : filtered.length === 0 ? (
        <EmptyState title="No matching products" />
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 2xl:grid-cols-3">
          {filtered.map((product) => (
            <article
              key={product.id}
              className="flex min-w-0 flex-col
                overflow-hidden rounded-2xl
                border border-border bg-soft-white
                shadow-soft"
            >
              <div className="relative">
                <EntityImage
                  src={product.imageUrl}
                  alt={product.name}
                  className="h-40 w-full rounded-none"
                />

                {product.featured && (
                  <span
                    className="absolute right-3 top-3
                      flex items-center gap-1
                      rounded-full bg-caramel
                      px-3 py-1 text-[10px]
                      font-semibold text-espresso"
                  >
                    <Star size={12} fill="currentColor" />
                    Featured
                  </span>
                )}
              </div>

              <div className="flex flex-1 flex-col gap-4 p-5">
                <div>
                  <p
                    className="text-[10px] font-medium
                      uppercase tracking-wider text-coffee-light"
                  >
                    {product.categoryName}
                  </p>

                  <div className="mt-2 flex flex-wrap justify-between gap-2">
                    <h3 className="text-base font-semibold">
                      {product.name}
                    </h3>

                    <span className="text-sm font-semibold text-coffee">
                      {formatPrice(product.basePrice)}
                    </span>
                  </div>

                  <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-muted">
                    {product.description ||
                      "No description provided."}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <StatusPill value={product.active} />

                  <StatusPill
                    value={product.available}
                    positive="Available"
                    negative="Unavailable"
                  />

                  {product.hasSizes && (
                    <span className="rounded-full bg-cream px-3 py-1 text-[10px] text-coffee">
                      Multiple sizes
                    </span>
                  )}

                  {product.customizable && (
                    <span className="rounded-full bg-cream px-3 py-1 text-[10px] text-coffee">
                      Customizable
                    </span>
                  )}
                </div>

                {!categoryMap[product.categoryId]?.active && (
                  <p className="text-xs text-danger">
                    Hidden because its category is inactive.
                  </p>
                )}

                <div className="mt-auto space-y-3 border-t border-border pt-4">
                  <div className="flex flex-wrap gap-2">
                    <ActionButton
                      icon={Pencil}
                      disabled={disabled}
                      onClick={() =>
                        setEditor({ record: product })
                      }
                    >
                      Edit
                    </ActionButton>

                    <ActionButton
                      icon={SlidersHorizontal}
                      disabled={disabled}
                      onClick={() =>
                        setConfigurationId(product.id)
                      }
                    >
                      Configure
                    </ActionButton>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <ActionButton
                      icon={Power}
                      danger={product.active}
                      disabled={disabled}
                      onClick={() =>
                        ask(
                          `${product.active ? "Deactivate" : "Activate"} ${product.name}?`,
                          () =>
                            product.active
                              ? productService.deactivate(product.id)
                              : productService.activate(product.id)
                        )
                      }
                    >
                      {product.active ? "Deactivate" : "Activate"}
                    </ActionButton>

                    <ActionButton
                      disabled={disabled}
                      onClick={() =>
                        ask(
                          `Change availability of ${product.name}?`,
                          () =>
                            productService.setAvailability(
                              product.id,
                              !product.available
                            )
                        )
                      }
                    >
                      {product.available
                        ? "Mark Unavailable"
                        : "Mark Available"}
                    </ActionButton>

                    <ActionButton
                      icon={Star}
                      disabled={disabled}
                      onClick={() =>
                        ask(
                          `Change featured status of ${product.name}?`,
                          () =>
                            productService.setFeatured(
                              product.id,
                              !product.featured
                            )
                        )
                      }
                    >
                      {product.featured
                        ? "Unfeature"
                        : "Feature"}
                    </ActionButton>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {loaded && (
        <p className="text-xs text-muted">
          Showing {filtered.length} of {products.length} products
        </p>
      )}

      {editor && (
        <AdminEntityForm
        imageType="PRODUCT"
          title={
            editor.record
              ? "Edit Product"
              : "Add Product"
          }
          description="Manage product information and pricing."
          fields={fields}
          initialValues={editor.record || {}}
          onSubmit={saveProduct}
          onClose={() => setEditor(null)}
        />
      )}

      {confirmation && (
        <ConfirmAction
          message={confirmation.message}
          onClose={() => setConfirmation(null)}
          onConfirm={async () => {
            await confirmation.action();
            setNotice("Product status updated successfully.");
            await load();
          }}
        />
      )}
    </div>
  );
}
