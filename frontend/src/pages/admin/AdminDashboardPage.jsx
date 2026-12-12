
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import { Link } from "react-router-dom";

import {
  Coffee,
  Layers3,
  SlidersHorizontal,
  Star,
  LayoutDashboard,
  RefreshCw,
  ArrowUpRight,
  ChevronRight,
  CheckCircle2,
  AlertCircle,
  CircleOff,
  ExternalLink,
  Package,
  Clock3,
  Settings2,
} from "lucide-react";

import AdminStatCard from "../../components/admin/AdminStatCard";
import AdminPageHeader from "../../components/admin/AdminPageHeader";

import { dashboardService } from "../../services/adminMenuService";

import useAuthStore from "../../store/authStore";

// ==================================================
// CONSTANTS
// ==================================================

const CATEGORY_COLORS = [
  "#6F4E37",
  "#C68E58",
  "#9CAF88",
  "#A67B5B",
  "#4B3023",
  "#D99A36",
];

const QUICK_ACTIONS = [
  {
    title: "Manage Categories",
    description: "Organize your coffee shop menu",
    icon: Layers3,
    path: "/admin/categories",
    color: "bg-coffee/10 text-coffee",
  },
  {
    title: "Manage Products",
    description: "Update products, sizes and prices",
    icon: Coffee,
    path: "/admin/products",
    color: "bg-caramel/20 text-coffee",
  },
  {
    title: "Manage Customization",
    description: "Configure groups and options",
    icon: SlidersHorizontal,
    path: "/admin/customization",
    color: "bg-sage/25 text-success",
  },
  {
    title: "View Customer Menu",
    description: "Preview the public menu",
    icon: ExternalLink,
    path: "/menu",
    color: "bg-cream text-coffee",
  },
];

const currencyFormatter = new Intl.NumberFormat(
  "en-LK",
  {
    style: "currency",
    currency: "LKR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }
);

const formatPrice = (value) => {
  if (value == null || !Number.isFinite(Number(value))) {
    return "—";
  }

  return currencyFormatter.format(Number(value));
};

const formatDate = (value) => {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Colombo",
  }).format(date);
};

const formatTime = (value) => {
  if (!value) return "—";

  return new Intl.DateTimeFormat("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
    timeZone: "Asia/Colombo",
  }).format(value);
};

// ==================================================
// REUSABLE LOCAL COMPONENTS
// ==================================================

function DashboardPanel({
  title,
  description,
  icon: Icon,
  children,
  className = "",
}) {
  return (
    <section
      className={`min-w-0 rounded-2xl
        border border-border/80 bg-soft-white
        p-5 shadow-soft sm:p-6 ${className}`}
    >
      <div className="mb-6 flex items-start gap-3">
        {Icon && (
          <div
            className="flex h-10 w-10 shrink-0
              items-center justify-center rounded-xl
              bg-coffee/10 text-coffee"
          >
            <Icon size={20} strokeWidth={1.8} />
          </div>
        )}

        <div className="min-w-0">
          <h3 className="text-base font-semibold text-espresso">
            {title}
          </h3>

          {description && (
            <p className="mt-1 text-xs leading-relaxed text-muted">
              {description}
            </p>
          )}
        </div>
      </div>

      {children}
    </section>
  );
}

function EmptyState({ message }) {
  return (
    <div
      className="flex flex-col items-center
        justify-center rounded-xl border
        border-dashed border-border px-4 py-10
        text-center"
    >
      <Package
        size={28}
        strokeWidth={1.5}
        className="mb-3 text-coffee-light"
      />

      <p className="text-xs leading-relaxed text-muted">
        {message}
      </p>
    </div>
  );
}

function PanelSkeleton({ rows = 4 }) {
  return (
    <div
      aria-label="Loading dashboard data"
      className="space-y-5"
    >
      {Array.from({ length: rows }).map((_, index) => (
        <div
          key={index}
          className="animate-pulse space-y-2
            motion-reduce:animate-none"
        >
          <div className="flex justify-between">
            <div className="h-3 w-28 rounded bg-border/80" />
            <div className="h-3 w-12 rounded bg-border/60" />
          </div>

          <div className="h-2.5 w-full rounded-full bg-border/50" />
        </div>
      ))}
    </div>
  );
}

function ProductStatus({ active, available }) {
  if (!active) {
    return (
      <span
        className="inline-flex items-center gap-1.5
          whitespace-nowrap rounded-full bg-border/60
          px-2.5 py-1 text-[10px] font-medium text-muted"
      >
        <span className="h-1.5 w-1.5 rounded-full bg-muted" />
        Inactive
      </span>
    );
  }

  if (!available) {
    return (
      <span
        className="inline-flex items-center gap-1.5
          whitespace-nowrap rounded-full bg-danger/10
          px-2.5 py-1 text-[10px] font-medium text-danger"
      >
        <span className="h-1.5 w-1.5 rounded-full bg-danger" />
        Unavailable
      </span>
    );
  }

  return (
    <span
      className="inline-flex items-center gap-1.5
        whitespace-nowrap rounded-full bg-sage/25
        px-2.5 py-1 text-[10px] font-medium text-success"
    >
      <span className="h-1.5 w-1.5 rounded-full bg-success" />
      Available
    </span>
  );
}

// ==================================================
// MAIN ADMIN DASHBOARD
// ==================================================

export default function AdminDashboardPage() {
  const user = useAuthStore((state) => state.user);

  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [lastUpdated, setLastUpdated] = useState(null);

  const requestRef = useRef(null);

  const firstName = user?.firstName || "Admin";

  // ==================================================
  // FETCH DASHBOARD DATA
  // ==================================================

  const fetchDashboardData = useCallback(async () => {
    requestRef.current?.abort();

    const controller = new AbortController();
    requestRef.current = controller;

    setIsLoading(true);
    setError("");

    try {
      const overview = await dashboardService.getOverview({
        signal: controller.signal,
      });

      if (
        controller.signal.aborted ||
        requestRef.current !== controller
      ) {
        return;
      }

      setData(overview);
      setLastUpdated(new Date());
    } catch (err) {
      if (
        controller.signal.aborted ||
        requestRef.current !== controller
      ) {
        return;
      }

      const status = err.response?.status;

      if (status === 403) {
        setError(
          "You do not have permission to access dashboard data."
        );
      } else if (status === 401) {
        setError(
          "Your session has expired. Please sign in again."
        );
      } else if (!err.response) {
        setError(
          "Unable to load dashboard data. Check your connection and backend server."
        );
      } else {
        setError(
          err.response?.data?.message ||
            "Failed to load dashboard data. Please try again."
        );
      }
    } finally {
      if (
        !controller.signal.aborted &&
        requestRef.current === controller
      ) {
        setIsLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    fetchDashboardData();

    return () => {
      requestRef.current?.abort();
    };
  }, [fetchDashboardData]);

  // ==================================================
  // CALCULATE STATISTICS
  // ==================================================

  const statistics = useMemo(() => {
    if (!data) return null;

    const {
      categories,
      products,
      customizationGroups,
      customizableProducts,
    } = data;

    const activeCategoryIds = new Set(
      categories
        .filter((category) => category.active)
        .map((category) => category.id)
    );

    const activeProducts = products.filter(
      (product) => product.active
    );

    const visibleProducts = activeProducts.filter(
      (product) =>
        activeCategoryIds.has(product.categoryId)
    );

    const availableProducts = visibleProducts.filter(
      (product) => product.available
    );

    const availableProductIds = new Set(
      availableProducts.map((product) => product.id)
    );

    const unavailableProducts = visibleProducts.filter(
      (product) => !product.available
    );

    const featuredProducts = availableProducts.filter(
      (product) => product.featured
    );

    const inactiveProducts = products.filter(
      (product) => !product.active
    );

    const hiddenByCategory = activeProducts.filter(
      (product) =>
        !activeCategoryIds.has(product.categoryId)
    );

    const activeGroups = customizationGroups.filter(
      (group) => group.active
    );

    const totalOptions = customizationGroups.reduce(
      (total, group) =>
        total + (group.options?.length || 0),
      0
    );

    const selectableOptions = activeGroups.reduce(
      (total, group) =>
        total +
        (group.options || []).filter(
          (option) => option.active && option.available
        ).length,
      0
    );

    const customizableCount = new Set(
      customizableProducts
        .filter((product) =>
          availableProductIds.has(product.id)
        )
        .map((product) => product.id)
    ).size;

    const categoryDistribution = [...categories]
      .sort(
        (a, b) =>
          (a.displayOrder ?? 0) -
            (b.displayOrder ?? 0) ||
          a.name.localeCompare(b.name)
      )
      .map((category, index) => {
        const categoryProducts = products.filter(
          (product) =>
            product.categoryId === category.id
        );

        return {
          id: category.id,
          name: category.name,
          active: category.active,
          count: categoryProducts.length,
          color:
            CATEGORY_COLORS[
              index % CATEGORY_COLORS.length
            ],
        };
      });

    const recentProducts = [...products]
      .sort((a, b) => {
        const dateA =
          Date.parse(a.updatedAt || a.createdAt) || 0;

        const dateB =
          Date.parse(b.updatedAt || b.createdAt) || 0;

        return dateB - dateA;
      })
      .slice(0, 5);

    return {
      totalCategories: categories.length,
      activeCategories: activeCategoryIds.size,
      totalProducts: products.length,
      activeProducts: activeProducts.length,
      availableProducts: availableProducts.length,
      unavailableProducts: unavailableProducts.length,
      inactiveProducts: inactiveProducts.length,
      hiddenByCategory: hiddenByCategory.length,
      featuredProducts: featuredProducts.length,
      customizableProducts: customizableCount,
      totalGroups: customizationGroups.length,
      activeGroups: activeGroups.length,
      totalOptions,
      selectableOptions,
      categoryDistribution,
      recentProducts,
    };
  }, [data]);

  const initialLoading = isLoading && !data;

  const maximumCategoryCount = Math.max(
    1,
    ...(statistics?.categoryDistribution || []).map(
      (category) => category.count
    )
  );

  const availabilityPercentage =
    statistics?.totalProducts > 0
      ? Math.round(
          (statistics.availableProducts /
            statistics.totalProducts) *
            100
        )
      : 0;

  const availabilityItems = [
    {
      label: "Available on menu",
      count: statistics?.availableProducts,
      icon: CheckCircle2,
      color: "#527A46",
      style: "bg-sage/25 text-success",
    },
    {
      label: "Unavailable",
      count: statistics?.unavailableProducts,
      icon: AlertCircle,
      color: "#D99A36",
      style: "bg-warning/15 text-[#A66B35]",
    },
    {
      label: "Inactive products",
      count: statistics?.inactiveProducts,
      icon: CircleOff,
      color: "#A67B5B",
      style: "bg-cream text-muted",
    },
    {
      label: "Hidden by inactive category",
      count: statistics?.hiddenByCategory,
      icon: Layers3,
      color: "#B74747",
      style: "bg-danger/10 text-danger",
    },
  ];

  return (
    <div className="space-y-7">

      {/* ==========================================
          WELCOME BANNER
      ========================================== */}

      <section
        className="relative isolate overflow-hidden
          rounded-2xl bg-gradient-to-br
          from-espresso via-coffee-dark to-coffee
          px-6 py-8 text-soft-white shadow-card
          sm:px-8 sm:py-10"
      >
        {/* Decorative Elements */}
        <div
          aria-hidden="true"
          className="absolute -right-16 -top-24
            h-72 w-72 rounded-full bg-caramel/10"
        />

        <div
          aria-hidden="true"
          className="absolute -bottom-32 right-24
            h-64 w-64 rounded-full border
            border-caramel/15"
        />

        <div
          aria-hidden="true"
          className="absolute right-12 top-1/2 hidden
            -translate-y-1/2 lg:block"
        >
          <Coffee
            size={145}
            strokeWidth={0.8}
            className="text-caramel/25"
          />
        </div>

        <div className="relative z-10 max-w-2xl">
          <div
            className="mb-4 inline-flex items-center
              gap-2 rounded-full border border-caramel/20
              bg-caramel/10 px-3 py-1.5"
          >
            <Coffee
              size={13}
              className="text-caramel"
            />

            <span
              className="text-[10px] font-medium
                uppercase tracking-[0.15em] text-caramel"
            >
              Brew & Bloom Management
            </span>
          </div>

          <h2
            className="break-words text-2xl font-semibold
              leading-tight tracking-tight sm:text-4xl"
          >
            Welcome back, {firstName}!
          </h2>

          <p
            className="mt-3 max-w-lg text-xs
              leading-relaxed text-white/70
              sm:text-sm"
          >
            Manage your coffee shop menu, products
            and customization options — all in one
            place.
          </p>

          <div
            className="mt-6 flex flex-wrap
              items-center gap-3"
          >
            <Link
              to="/admin/products"
              className="inline-flex items-center gap-2
                rounded-xl bg-caramel px-4 py-3
                text-xs font-semibold text-espresso
                transition hover:bg-[#D7A574]"
            >
              <Coffee size={17} />
              Manage Products
            </Link>

            <Link
              to="/menu"
              className="inline-flex items-center gap-2
                rounded-xl border border-white/20
                bg-white/5 px-4 py-3 text-xs
                font-medium text-soft-white
                transition hover:bg-white/10"
            >
              View Menu
              <ArrowUpRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      {/* ==========================================
          DASHBOARD PAGE HEADER
      ========================================== */}

      <AdminPageHeader
        title="Dashboard Overview"
        eyebrow="Overview"
        description="Monitor your menu and manage your coffee shop."
        icon={LayoutDashboard}
        actionLabel={
          isLoading ? "Refreshing..." : "Refresh Data"
        }
        actionIcon={RefreshCw}
        onAction={fetchDashboardData}
        actionDisabled={isLoading}
      >
        {lastUpdated && (
          <div
            className="flex items-center gap-1.5
              text-[11px] text-muted"
          >
            <Clock3 size={14} />
            Updated {formatTime(lastUpdated)}
          </div>
        )}
      </AdminPageHeader>

      {/* ==========================================
          ERROR MESSAGE
      ========================================== */}

      {error && (
        <div
          role="alert"
          className="flex flex-col gap-4 rounded-2xl
            border border-danger/20 bg-danger/5
            p-4 sm:flex-row sm:items-center
            sm:justify-between"
        >
          <div className="flex items-start gap-3">
            <AlertCircle
              size={21}
              className="mt-0.5 shrink-0 text-danger"
            />

            <div>
              <p className="text-sm font-semibold text-danger">
                Dashboard data could not be loaded
              </p>

              <p className="mt-1 text-xs leading-relaxed text-muted">
                {error}
              </p>

              {data && (
                <p className="mt-2 text-xs font-medium text-coffee">
                  Showing the last successfully loaded data.
                </p>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={fetchDashboardData}
            disabled={isLoading}
            className="inline-flex shrink-0 items-center
              justify-center gap-2 rounded-xl
              border border-danger/20 bg-soft-white
              px-4 py-2.5 text-xs font-semibold
              text-danger transition hover:bg-danger/10
              disabled:opacity-50"
          >
            <RefreshCw size={15} />
            Try Again
          </button>
        </div>
      )}

      {/* ==========================================
          STATISTICS CARDS
      ========================================== */}

      <div
        className="grid grid-cols-1 gap-4
          sm:grid-cols-2 2xl:grid-cols-4"
      >
        <AdminStatCard
          title="Total Categories"
          value={statistics?.totalCategories}
          icon={Layers3}
          description={
            statistics
              ? `${statistics.activeCategories} active categories`
              : "Category data unavailable"
          }
          variant="coffee"
          link="/admin/categories"
          linkLabel="View categories"
          loading={initialLoading}
        />

        <AdminStatCard
          title="Total Products"
          value={statistics?.totalProducts}
          icon={Coffee}
          description={
            statistics
              ? `${statistics.availableProducts} available on menu`
              : "Product data unavailable"
          }
          variant="caramel"
          link="/admin/products"
          linkLabel="View products"
          loading={initialLoading}
        />

        <AdminStatCard
          title="Customizable Products"
          value={statistics?.customizableProducts}
          icon={SlidersHorizontal}
          description="Available with usable customization options"
          variant="sage"
          link="/admin/customization"
          linkLabel="Manage customization"
          loading={initialLoading}
        />

        <AdminStatCard
          title="Featured Products"
          value={statistics?.featuredProducts}
          icon={Star}
          description="Available products highlighted on the menu"
          variant="amber"
          link="/admin/products"
          linkLabel="View products"
          loading={initialLoading}
        />
      </div>

      {/* ==========================================
          CATEGORY DISTRIBUTION & QUICK ACTIONS
      ========================================== */}

      <div
        className="grid grid-cols-1 gap-6
          xl:grid-cols-5"
      >
        {/* Menu Overview */}
        <DashboardPanel
          title="Menu Overview"
          description="Product distribution by category"
          icon={Layers3}
          className="xl:col-span-3"
        >
          {initialLoading ? (
            <PanelSkeleton />
          ) : !statistics ? (
            <EmptyState message="Category data is unavailable." />
          ) : statistics.categoryDistribution.length === 0 ? (
            <EmptyState message="No menu categories have been created yet." />
          ) : (
            <div className="space-y-6">
              {statistics.categoryDistribution.map(
                (category) => (
                  <div key={category.id}>
                    <div
                      className="mb-2 flex items-center
                        justify-between gap-3"
                    >
                      <div className="flex min-w-0 items-center gap-2">
                        <span
                          className="h-2.5 w-2.5 shrink-0
                            rounded-full"
                          style={{
                            backgroundColor: category.color,
                          }}
                        />

                        <p
                          className="truncate text-xs
                            font-medium text-espresso
                            sm:text-sm"
                        >
                          {category.name}
                        </p>

                        {!category.active && (
                          <span
                            className="rounded-full
                              bg-border/60 px-2 py-0.5
                              text-[9px] text-muted"
                          >
                            Inactive
                          </span>
                        )}
                      </div>

                      <span
                        className="shrink-0 text-xs
                          font-medium text-muted"
                      >
                        {category.count}{" "}
                        {category.count === 1
                          ? "product"
                          : "products"}
                      </span>
                    </div>

                    <div
                      role="meter"
                      aria-label={`${category.name} product count`}
                      aria-valuemin={0}
                      aria-valuemax={maximumCategoryCount}
                      aria-valuenow={category.count}
                      className="h-2.5 overflow-hidden
                        rounded-full bg-cream"
                    >
                      <div
                        className="h-full rounded-full
                          transition-[width] duration-700
                          motion-reduce:transition-none"
                        style={{
                          width: `${
                            (category.count /
                              maximumCategoryCount) *
                            100
                          }%`,
                          backgroundColor: category.color,
                        }}
                      />
                    </div>
                  </div>
                )
              )}

              <div
                className="flex items-center
                  justify-between gap-3 border-t
                  border-border/70 pt-4"
              >
                <p className="text-xs text-muted">
                  {statistics.totalProducts} total products
                </p>

                <Link
                  to="/admin/categories"
                  className="inline-flex items-center
                    gap-1 text-xs font-semibold
                    text-coffee hover:text-espresso"
                >
                  Manage categories
                  <ArrowUpRight size={15} />
                </Link>
              </div>
            </div>
          )}
        </DashboardPanel>

        {/* Quick Actions */}
        <DashboardPanel
          title="Quick Actions"
          description="Access your menu management tools"
          icon={Settings2}
          className="xl:col-span-2"
        >
          <div className="space-y-3">
            {QUICK_ACTIONS.map((action) => {
              const Icon = action.icon;

              return (
                <Link
                  key={action.path}
                  to={action.path}
                  className="group flex items-center
                    gap-3 rounded-xl border
                    border-border/60 bg-cream/40
                    p-3 transition
                    hover:border-caramel/50
                    hover:bg-cream"
                >
                  <div
                    className={`flex h-10 w-10
                      shrink-0 items-center justify-center
                      rounded-lg ${action.color}`}
                  >
                    <Icon
                      size={19}
                      strokeWidth={1.8}
                    />
                  </div>

                  <div className="min-w-0 flex-1">
                    <p
                      className="text-xs font-semibold
                        text-espresso"
                    >
                      {action.title}
                    </p>

                    <p
                      className="mt-1 text-[10px]
                        leading-relaxed text-muted"
                    >
                      {action.description}
                    </p>
                  </div>

                  <ChevronRight
                    size={17}
                    className="shrink-0 text-coffee-light
                      transition-transform
                      group-hover:translate-x-0.5"
                  />
                </Link>
              );
            })}
          </div>
        </DashboardPanel>
      </div>

      {/* ==========================================
          PRODUCT AVAILABILITY & CUSTOMIZATION
      ========================================== */}

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">

        {/* Product Availability */}
        <DashboardPanel
          title="Product Availability"
          description="Current menu visibility and availability"
          icon={Package}
        >
          {initialLoading ? (
            <PanelSkeleton />
          ) : !statistics ? (
            <EmptyState message="Availability data is unavailable." />
          ) : (
            <>
              <div
                className="mb-6 flex items-center gap-5
                  rounded-xl bg-cream/60 p-4"
              >
                <div
                  role="img"
                  aria-label={
                    statistics.totalProducts
                      ? `${availabilityPercentage}% of products available`
                      : "No products"
                  }
                  className="relative flex h-24 w-24
                    shrink-0 items-center justify-center
                    rounded-full"
                  style={{
                    background: `conic-gradient(
                      #527A46 ${availabilityPercentage}%,
                      #E5DBD0 ${availabilityPercentage}% 100%
                    )`,
                  }}
                >
                  <div
                    className="flex h-[76px] w-[76px]
                      items-center justify-center
                      rounded-full bg-soft-white"
                  >
                    <span
                      className="text-xl font-semibold
                        text-espresso"
                    >
                      {statistics.totalProducts > 0
                        ? `${availabilityPercentage}%`
                        : "—"}
                    </span>
                  </div>
                </div>

                <div>
                  <p
                    className="text-2xl font-semibold
                      text-espresso"
                  >
                    {statistics.availableProducts}
                    <span className="text-sm text-muted">
                      {" "}/ {statistics.totalProducts}
                    </span>
                  </p>

                  <p className="mt-1 text-xs font-medium text-coffee">
                    Available on menu
                  </p>

                  <p className="mt-2 text-[10px] leading-relaxed text-muted">
                    Active products in active categories
                    marked as available.
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                {availabilityItems.map((item) => {
                  const Icon = item.icon;

                  return (
                    <div
                      key={item.label}
                      className="flex items-center
                        justify-between gap-3"
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className={`flex h-8 w-8
                            shrink-0 items-center
                            justify-center rounded-lg
                            ${item.style}`}
                        >
                          <Icon size={16} />
                        </div>

                        <p className="text-xs text-muted">
                          {item.label}
                        </p>
                      </div>

                      <span
                        className="text-sm font-semibold
                          text-espresso tabular-nums"
                      >
                        {item.count}
                      </span>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </DashboardPanel>

        {/* Customization Overview */}
        <DashboardPanel
          title="Customization Overview"
          description="Coffee personalization groups and options"
          icon={SlidersHorizontal}
        >
          {initialLoading ? (
            <PanelSkeleton rows={3} />
          ) : !statistics ? (
            <EmptyState message="Customization data is unavailable." />
          ) : (
            <>
              <div className="mb-5 grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-cream/70 p-4">
                  <p className="text-[11px] text-muted">
                    Total Groups
                  </p>

                  <p
                    className="mt-2 text-2xl font-semibold
                      text-espresso"
                  >
                    {statistics.totalGroups}
                  </p>

                  <p className="mt-1 text-[10px] text-success">
                    {statistics.activeGroups} active
                  </p>
                </div>

                <div className="rounded-xl bg-cream/70 p-4">
                  <p className="text-[11px] text-muted">
                    Total Options
                  </p>

                  <p
                    className="mt-2 text-2xl font-semibold
                      text-espresso"
                  >
                    {statistics.totalOptions}
                  </p>

                  <p className="mt-1 text-[10px] text-success">
                    {statistics.selectableOptions} selectable
                  </p>
                </div>
              </div>

              {data.customizationGroups.length === 0 ? (
                <EmptyState message="No customization groups have been created." />
              ) : (
                <div className="space-y-3">
                  {[...data.customizationGroups]
                    .sort(
                      (a, b) =>
                        (a.displayOrder ?? 0) -
                        (b.displayOrder ?? 0)
                    )
                    .map((group) => (
                      <div
                        key={group.id}
                        className="flex items-center
                          justify-between gap-3 rounded-xl
                          border border-border/60 p-3"
                      >
                        <div className="min-w-0">
                          <p
                            className="truncate text-xs
                              font-semibold text-espresso"
                          >
                            {group.name}
                          </p>

                          <p className="mt-1 text-[10px] text-muted">
                            {group.options?.length || 0} options
                            {" · "}
                            {group.minSelections}–
                            {group.maxSelections} selections
                          </p>
                        </div>

                        <span
                          className={`shrink-0 rounded-full
                            px-2.5 py-1 text-[10px]
                            font-medium
                            ${
                              group.active
                                ? "bg-sage/25 text-success"
                                : "bg-border/60 text-muted"
                            }`}
                        >
                          {group.active ? "Active" : "Inactive"}
                        </span>
                      </div>
                    ))}
                </div>
              )}

              <Link
                to="/admin/customization"
                className="mt-5 inline-flex items-center
                  gap-2 text-xs font-semibold
                  text-coffee hover:text-espresso"
              >
                Manage customization
                <ArrowUpRight size={15} />
              </Link>
            </>
          )}
        </DashboardPanel>
      </div>

      {/* ==========================================
          RECENT PRODUCT UPDATES
      ========================================== */}

      <DashboardPanel
        title="Recently Updated Products"
        description="Latest changes to your menu products"
        icon={Clock3}
      >
        {initialLoading ? (
          <PanelSkeleton rows={5} />
        ) : !statistics ? (
          <EmptyState message="Recent product data is unavailable." />
        ) : statistics.recentProducts.length === 0 ? (
          <EmptyState message="No products have been created yet." />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[650px] text-left">
                <thead>
                  <tr
                    className="border-b border-border
                      bg-cream/50 text-[11px]
                      font-medium text-muted"
                  >
                    <th className="rounded-tl-lg px-4 py-3">
                      Product
                    </th>
                    <th className="px-4 py-3">
                      Category
                    </th>
                    <th className="px-4 py-3">
                      Base Price
                    </th>
                    <th className="px-4 py-3">
                      Status
                    </th>
                    <th className="rounded-tr-lg px-4 py-3">
                      Updated
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-border/60">
                  {statistics.recentProducts.map(
                    (product) => {
                      const categoryActive =
                        data.categories.some(
                          (category) =>
                            category.id ===
                              product.categoryId &&
                            category.active
                        );

                      return (
                        <tr
                          key={product.id}
                          className="transition-colors
                            hover:bg-cream/30"
                        >
                          <td className="px-4 py-4">
                            <div className="flex items-center gap-3">
                              <div
                                className="relative flex h-11 w-11
                                  shrink-0 items-center
                                  justify-center overflow-hidden
                                  rounded-xl bg-cream"
                              >
                                <Coffee
                                  size={20}
                                  className="text-coffee-light"
                                />

                                {product.imageUrl && (
                                  <img
                                    src={product.imageUrl}
                                    alt={product.name}
                                    loading="lazy"
                                    className="absolute inset-0
                                      h-full w-full object-cover"
                                    onError={(event) => {
                                      event.currentTarget.hidden = true;
                                    }}
                                  />
                                )}
                              </div>

                              <div>
                                <p
                                  className="text-xs
                                    font-semibold text-espresso"
                                >
                                  {product.name}
                                </p>

                                {product.featured && (
                                  <span
                                    className="mt-1 inline-flex
                                      items-center gap-1
                                      text-[9px] text-coffee-light"
                                  >
                                    <Star size={10} />
                                    Featured
                                  </span>
                                )}
                              </div>
                            </div>
                          </td>

                          <td className="px-4 py-4 text-xs text-muted">
                            {product.categoryName || "—"}
                          </td>

                          <td
                            className="whitespace-nowrap px-4 py-4
                              text-xs font-medium text-espresso"
                          >
                            {formatPrice(product.basePrice)}
                          </td>

                          <td className="px-4 py-4">
                            {product.active && !categoryActive ? (
                              <span
                                className="whitespace-nowrap
                                  rounded-full bg-border/60
                                  px-2.5 py-1 text-[10px]
                                  font-medium text-muted"
                              >
                                Hidden by category
                              </span>
                            ) : (
                              <ProductStatus
                                active={product.active}
                                available={product.available}
                              />
                            )}
                          </td>

                          <td
                            className="whitespace-nowrap
                              px-4 py-4 text-xs text-muted"
                          >
                            {formatDate(
                              product.updatedAt ||
                                product.createdAt
                            )}
                          </td>
                        </tr>
                      );
                    }
                  )}
                </tbody>
              </table>
            </div>

            <div
              className="mt-5 flex items-center
                justify-between gap-3 border-t
                border-border/70 pt-4"
            >
              <p className="text-[11px] text-muted">
                Showing {statistics.recentProducts.length}
                {" of "}
                {statistics.totalProducts} products
              </p>

              <Link
                to="/admin/products"
                className="inline-flex items-center
                  gap-1 text-xs font-semibold
                  text-coffee hover:text-espresso"
              >
                View all products
                <ArrowUpRight size={15} />
              </Link>
            </div>
          </>
        )}
      </DashboardPanel>

      {/* ==========================================
          FUTURE MODULE INFORMATION
      ========================================== */}

      <section
        className="flex items-start gap-3 rounded-2xl
          border border-dashed border-coffee-light/40
          bg-soft-white/50 p-5"
      >
        <div
          className="flex h-10 w-10 shrink-0
            items-center justify-center rounded-xl
            bg-coffee/10 text-coffee"
        >
          <Coffee size={21} strokeWidth={1.7} />
        </div>

        <div>
          <p className="text-xs font-semibold text-espresso">
            More features are brewing
          </p>

          <p className="mt-1 text-xs leading-relaxed text-muted">
            Order management, reservations, table operations,
            inventory, customer reviews and sales reports
            will become available as their modules are
            implemented.
          </p>
        </div>
      </section>
    </div>
  );
}
