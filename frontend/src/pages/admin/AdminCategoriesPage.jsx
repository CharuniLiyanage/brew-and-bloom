
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import {
  Layers3,
  CheckCircle2,
  CircleOff,
  Search,
  Plus,
  Pencil,
  Power,
  RefreshCw,
  AlertCircle,
  ImageIcon,
  LoaderCircle,
  X,
  ArrowUpDown,
} from "lucide-react";

import AdminPageHeader from "../../components/admin/AdminPageHeader";
import AdminStatCard from "../../components/admin/AdminStatCard";
import AdminModal from "../../components/admin/AdminModal";
import CategoryFormModal from "../../components/admin/categories/CategoryFormModal";

import {
  categoryService,
} from "../../services/adminMenuService";

// ==================================================
// HELPER FUNCTIONS
// ==================================================

function getErrorMessage(error, fallback) {
  const message = error.response?.data?.message;

  return typeof message === "string"
    ? message
    : fallback;
}

function formatDate(value) {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Colombo",
  }).format(date);
}

// ==================================================
// CATEGORY IMAGE
// ==================================================

function CategoryImage({ category }) {
  const [failedUrl, setFailedUrl] = useState(null);

  const showImage =
    category.imageUrl &&
    failedUrl !== category.imageUrl;

  return (
    <div
      className="relative flex h-14 w-14 shrink-0
        items-center justify-center overflow-hidden
        rounded-xl bg-cream sm:h-16 sm:w-16"
    >
      {showImage ? (
        <img
          src={category.imageUrl}
          alt={category.name}
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() =>
            setFailedUrl(category.imageUrl)
          }
          className="h-full w-full object-cover"
        />
      ) : (
        <ImageIcon
          size={23}
          strokeWidth={1.5}
          className="text-coffee-light"
          aria-hidden="true"
        />
      )}
    </div>
  );
}

// ==================================================
// CATEGORY STATUS
// ==================================================

function CategoryStatus({ active }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5
        whitespace-nowrap rounded-full px-3 py-1
        text-[10px] font-semibold
        ${
          active
            ? "bg-sage/25 text-success"
            : "bg-border/70 text-muted"
        }`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full
          ${active ? "bg-success" : "bg-muted"}`}
      />

      {active ? "Active" : "Inactive"}
    </span>
  );
}

// ==================================================
// LOADING SKELETON
// ==================================================

function CategorySkeleton() {
  return (
    <div
      aria-label="Loading categories"
      className="divide-y divide-border/60"
    >
      {Array.from({ length: 4 }).map((_, index) => (
        <div
          key={index}
          className="flex animate-pulse items-center
            gap-4 p-5 motion-reduce:animate-none"
        >
          <div className="h-14 w-14 shrink-0 rounded-xl bg-border/70" />

          <div className="flex-1 space-y-3">
            <div className="h-4 w-32 rounded bg-border/80" />
            <div className="h-3 w-3/4 rounded bg-border/50" />
          </div>

          <div className="h-6 w-16 rounded-full bg-border/60" />
        </div>
      ))}
    </div>
  );
}

// ==================================================
// MAIN PAGE
// ==================================================

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [hasLoaded, setHasLoaded] = useState(false);
  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sortBy, setSortBy] = useState("displayOrder");

  const [formOpen, setFormOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);

  const [confirmCategory, setConfirmCategory] = useState(null);
  const [statusUpdating, setStatusUpdating] = useState(false);
  const [confirmationError, setConfirmationError] = useState("");

  const requestRef = useRef(null);

  // ==================================================
  // FETCH CATEGORIES
  // ==================================================

  const fetchCategories = useCallback(async () => {
    requestRef.current?.abort();

    const controller = new AbortController();
    requestRef.current = controller;

    setLoading(true);
    setError("");

    try {
      const result = await categoryService.getAll({
        signal: controller.signal,
      });

      if (
        controller.signal.aborted ||
        requestRef.current !== controller
      ) {
        return;
      }

      if (!Array.isArray(result)) {
        throw new Error("Invalid category response.");
      }

      setCategories(result);
      setHasLoaded(true);
    } catch (err) {
      if (
        controller.signal.aborted ||
        requestRef.current !== controller
      ) {
        return;
      }

      setError(
        getErrorMessage(
          err,
          "Unable to load categories. Check your backend connection."
        )
      );
    } finally {
      if (
        !controller.signal.aborted &&
        requestRef.current === controller
      ) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    fetchCategories();

    return () => {
      requestRef.current?.abort();
    };
  }, [fetchCategories]);

  // Automatically dismiss success notification
  useEffect(() => {
    if (!notice) return;

    const timeout = window.setTimeout(() => {
      setNotice("");
    }, 4500);

    return () => window.clearTimeout(timeout);
  }, [notice]);

  // ==================================================
  // STATISTICS
  // ==================================================

  const activeCount = categories.filter(
    (category) => category.active
  ).length;

  const inactiveCount =
    categories.length - activeCount;

  // ==================================================
  // SEARCH, FILTER AND SORT
  // ==================================================

  const filteredCategories = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    return categories
      .filter((category) => {
        const matchesSearch =
          !keyword ||
          [
            category.name,
            category.slug,
            category.description,
          ].some((value) =>
            String(value || "")
              .toLowerCase()
              .includes(keyword)
          );

        const matchesStatus =
          statusFilter === "all" ||
          (statusFilter === "active" && category.active) ||
          (statusFilter === "inactive" && !category.active);

        return matchesSearch && matchesStatus;
      })
      .sort((a, b) => {
        if (sortBy === "name") {
          return a.name.localeCompare(b.name);
        }

        if (sortBy === "recent") {
          return (
            (Date.parse(b.updatedAt || b.createdAt) || 0) -
            (Date.parse(a.updatedAt || a.createdAt) || 0)
          );
        }

        return (
          (a.displayOrder ?? 0) -
            (b.displayOrder ?? 0) ||
          a.name.localeCompare(b.name)
        );
      });
  }, [categories, search, statusFilter, sortBy]);

  const initialLoading = loading && !hasLoaded;

  const controlsDisabled =
    loading || formOpen || Boolean(confirmCategory);

  // ==================================================
  // ADD AND EDIT
  // ==================================================

  const handleAdd = () => {
    setEditingCategory(null);
    setFormOpen(true);
    setNotice("");
  };

  const handleEdit = (category) => {
    setEditingCategory(category);
    setFormOpen(true);
    setNotice("");
  };

  const closeForm = () => {
    setFormOpen(false);
    setEditingCategory(null);
  };

  const handleSave = async (payload) => {
    if (editingCategory) {
      await categoryService.update(
        editingCategory.id,
        payload
      );

      setNotice("Category updated successfully.");
    } else {
      await categoryService.create(payload);

      setNotice("Category created successfully.");

      setSearch("");
      setStatusFilter("all");
    }

    await fetchCategories();
  };

  // ==================================================
  // ACTIVATE AND DEACTIVATE
  // ==================================================

  const openConfirmation = (category) => {
    setConfirmCategory(category);
    setConfirmationError("");
    setNotice("");
  };

  const closeConfirmation = () => {
    if (statusUpdating) return;

    setConfirmCategory(null);
    setConfirmationError("");
  };

  const handleStatusChange = async () => {
    if (!confirmCategory || statusUpdating) return;

    setStatusUpdating(true);
    setConfirmationError("");

    try {
      if (confirmCategory.active) {
        await categoryService.deactivate(
          confirmCategory.id
        );

        setNotice("Category deactivated successfully.");
      } else {
        await categoryService.activate(
          confirmCategory.id
        );

        setNotice("Category activated successfully.");
      }

      setConfirmCategory(null);

      await fetchCategories();
    } catch (err) {
      setConfirmationError(
        getErrorMessage(
          err,
          "Unable to update category status."
        )
      );
    } finally {
      setStatusUpdating(false);
    }
  };

  const resetFilters = () => {
    setSearch("");
    setStatusFilter("all");
    setSortBy("displayOrder");
  };

  // ==================================================
  // PAGE UI
  // ==================================================

  return (
    <div className="space-y-7">

      {/* Page Header */}
      <AdminPageHeader
        title="Categories"
        eyebrow="Menu Management"
        description="Organize your coffee shop menu into categories and manage their visibility."
        icon={Layers3}
        actionLabel="Add Category"
        actionIcon={Plus}
        onAction={handleAdd}
        actionDisabled={controlsDisabled}
      >
        <button
          type="button"
          onClick={fetchCategories}
          disabled={controlsDisabled}
          aria-label="Refresh categories"
          title="Refresh categories"
          className="inline-flex min-h-[44px]
            items-center justify-center gap-2
            rounded-xl border border-border
            bg-soft-white px-4 py-3
            text-xs font-semibold text-coffee
            transition hover:bg-cream
            disabled:opacity-50"
        >
          <RefreshCw
            size={17}
            className={
              loading
                ? "animate-spin motion-reduce:animate-none"
                : ""
            }
          />

          <span className="hidden sm:inline">
            Refresh
          </span>
        </button>
      </AdminPageHeader>

      {/* Success Notification */}
      {notice && (
        <div
          role="status"
          className="flex items-center gap-3
            rounded-xl border border-sage/50
            bg-sage/15 p-4"
        >
          <CheckCircle2
            size={20}
            className="shrink-0 text-success"
          />

          <p className="flex-1 text-xs font-medium text-success">
            {notice}
          </p>

          <button
            type="button"
            onClick={() => setNotice("")}
            aria-label="Dismiss notification"
            className="rounded-md p-1 text-success"
          >
            <X size={17} />
          </button>
        </div>
      )}

      {/* API Error */}
      {error && (
        <div
          role="alert"
          className="flex flex-col gap-3 rounded-xl
            border border-danger/20 bg-danger/5
            p-4 sm:flex-row sm:items-center"
        >
          <AlertCircle
            size={21}
            className="shrink-0 text-danger"
          />

          <div className="flex-1">
            <p className="text-xs font-semibold text-danger">
              {error}
            </p>

            {hasLoaded && (
              <p className="mt-1 text-xs text-muted">
                Showing the last successfully loaded categories.
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={fetchCategories}
            disabled={controlsDisabled}
            className="rounded-lg border border-danger/20
              px-4 py-2 text-xs font-semibold
              text-danger hover:bg-danger/10
              disabled:opacity-50"
          >
            Try Again
          </button>
        </div>
      )}

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <AdminStatCard
          title="Total Categories"
          value={hasLoaded ? categories.length : null}
          icon={Layers3}
          description="All registered menu categories"
          variant="coffee"
          loading={initialLoading}
        />

        <AdminStatCard
          title="Active Categories"
          value={hasLoaded ? activeCount : null}
          icon={CheckCircle2}
          description="Visible in the customer menu"
          variant="sage"
          loading={initialLoading}
        />

        <AdminStatCard
          title="Inactive Categories"
          value={hasLoaded ? inactiveCount : null}
          icon={CircleOff}
          description="Hidden from the customer menu"
          variant="caramel"
          loading={initialLoading}
        />
      </div>

      {/* Category Management Panel */}
      <section
        aria-busy={loading}
        className="min-w-0 overflow-hidden rounded-2xl
          border border-border/80 bg-soft-white shadow-soft"
      >

        {/* Search and Filters */}
        <div
          className="flex flex-col gap-3 border-b
            border-border/70 p-4 sm:p-5 xl:flex-row"
        >
          {/* Search */}
          <div className="relative min-w-0 flex-1">
            <Search
              size={18}
              className="pointer-events-none absolute
                left-4 top-1/2 -translate-y-1/2
                text-coffee-light"
            />

            <input
              type="search"
              aria-label="Search categories"
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
              placeholder="Search categories..."
              className="input-field pl-11"
            />
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">

            {/* Status Filter */}
            <select
              aria-label="Filter by category status"
              value={statusFilter}
              onChange={(event) =>
                setStatusFilter(event.target.value)
              }
              className="input-field cursor-pointer sm:w-auto"
            >
              <option value="all">All statuses</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>

            {/* Sort */}
            <div className="relative">
              <ArrowUpDown
                size={16}
                className="pointer-events-none absolute
                  left-3 top-1/2 -translate-y-1/2
                  text-coffee-light"
              />

              <select
                aria-label="Sort categories"
                value={sortBy}
                onChange={(event) =>
                  setSortBy(event.target.value)
                }
                className="input-field cursor-pointer
                  pl-9 sm:w-auto"
              >
                <option value="displayOrder">
                  Display order
                </option>

                <option value="name">
                  Name A–Z
                </option>

                <option value="recent">
                  Recently updated
                </option>
              </select>
            </div>
          </div>
        </div>

        {/* List Content */}
        {initialLoading ? (
          <CategorySkeleton />
        ) : !hasLoaded ? (
          <div className="px-5 py-16 text-center">
            <AlertCircle
              size={36}
              className="mx-auto mb-4 text-coffee-light"
            />

            <p className="text-sm font-semibold text-espresso">
              Category data unavailable
            </p>

            <p className="mt-2 text-xs text-muted">
              Refresh the page or try loading the data again.
            </p>
          </div>
        ) : filteredCategories.length === 0 ? (
          <div className="px-5 py-16 text-center">
            <div
              className="mx-auto mb-5 flex h-16 w-16
                items-center justify-center rounded-2xl
                bg-cream text-coffee-light"
            >
              <Layers3 size={30} strokeWidth={1.5} />
            </div>

            <h3 className="text-base font-semibold text-espresso">
              {categories.length === 0
                ? "No categories yet"
                : "No matching categories"}
            </h3>

            <p className="mx-auto mt-2 max-w-sm text-xs leading-relaxed text-muted">
              {categories.length === 0
                ? "Create your first category to organize your coffee shop menu."
                : "Try another search or change the selected filters."}
            </p>

            <button
              type="button"
              onClick={
                categories.length === 0
                  ? handleAdd
                  : resetFilters
              }
              disabled={controlsDisabled}
              className="mt-5 rounded-xl bg-coffee
                px-5 py-3 text-xs font-semibold
                text-soft-white hover:bg-espresso
                disabled:opacity-50"
            >
              {categories.length === 0
                ? "Add Category"
                : "Clear Filters"}
            </button>
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden overflow-x-auto lg:block">
              <table className="w-full min-w-[760px] text-left">
                <thead>
                  <tr
                    className="border-b border-border/70
                      bg-cream/50 text-[11px] text-muted"
                  >
                    <th scope="col" className="px-5 py-4">
                      Category
                    </th>

                    <th scope="col" className="px-4 py-4">
                      Display Order
                    </th>

                    <th scope="col" className="px-4 py-4">
                      Status
                    </th>

                    <th scope="col" className="px-4 py-4">
                      Updated
                    </th>

                    <th
                      scope="col"
                      className="px-5 py-4 text-right"
                    >
                      Actions
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-border/60">
                  {filteredCategories.map((category) => (
                    <tr
                      key={category.id}
                      className="transition hover:bg-cream/30"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-4">
                          <CategoryImage category={category} />

                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-espresso">
                              {category.name}
                            </p>

                            <p className="mt-1 text-[10px] text-coffee-light">
                              /{category.slug}
                            </p>

                            {category.description && (
                              <p
                                title={category.description}
                                className="mt-1 max-w-[280px]
                                  truncate text-[11px] text-muted"
                              >
                                {category.description}
                              </p>
                            )}
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-4 text-xs text-coffee">
                        <span className="rounded-lg bg-cream px-3 py-1.5">
                          #{category.displayOrder}
                        </span>
                      </td>

                      <td className="px-4 py-4">
                        <CategoryStatus active={category.active} />
                      </td>

                      <td className="whitespace-nowrap px-4 py-4 text-xs text-muted">
                        {formatDate(
                          category.updatedAt ||
                            category.createdAt
                        )}
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => handleEdit(category)}
                            disabled={controlsDisabled}
                            aria-label={`Edit ${category.name}`}
                            title="Edit category"
                            className="flex h-9 w-9 items-center
                              justify-center rounded-lg
                              bg-coffee/10 text-coffee
                              transition hover:bg-coffee
                              hover:text-soft-white
                              disabled:opacity-40"
                          >
                            <Pencil size={16} />
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              openConfirmation(category)
                            }
                            disabled={controlsDisabled}
                            aria-label={`${
                              category.active
                                ? "Deactivate"
                                : "Activate"
                            } ${category.name}`}
                            title={
                              category.active
                                ? "Deactivate category"
                                : "Activate category"
                            }
                            className={`flex h-9 w-9
                              items-center justify-center
                              rounded-lg transition
                              disabled:opacity-40
                              ${
                                category.active
                                  ? "bg-danger/10 text-danger hover:bg-danger hover:text-white"
                                  : "bg-sage/25 text-success hover:bg-success hover:text-white"
                              }`}
                          >
                            <Power size={17} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Category Cards */}
            <div className="divide-y divide-border/70 lg:hidden">
              {filteredCategories.map((category) => (
                <article
                  key={category.id}
                  className="space-y-4 p-4 sm:p-5"
                >
                  <div className="flex items-start gap-3">
                    <CategoryImage category={category} />

                    <div className="min-w-0 flex-1">
                      <h3 className="break-words text-sm font-semibold text-espresso">
                        {category.name}
                      </h3>

                      <p className="mt-1 break-all text-[10px] text-coffee-light">
                        /{category.slug}
                      </p>

                      <p className="mt-2 text-xs text-muted">
                        {category.description ||
                          "No description provided."}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <CategoryStatus active={category.active} />

                    <span className="text-[11px] text-muted">
                      Order: #{category.displayOrder}
                    </span>

                    <span className="text-[11px] text-muted">
                      Updated:{" "}
                      {formatDate(
                        category.updatedAt ||
                          category.createdAt
                      )}
                    </span>
                  </div>

                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => handleEdit(category)}
                      disabled={controlsDisabled}
                      className="inline-flex flex-1 items-center
                        justify-center gap-2 rounded-lg
                        border border-border px-3 py-2.5
                        text-xs font-semibold text-coffee
                        hover:bg-cream disabled:opacity-40"
                    >
                      <Pencil size={15} />
                      Edit
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        openConfirmation(category)
                      }
                      disabled={controlsDisabled}
                      className={`inline-flex flex-1
                        items-center justify-center gap-2
                        rounded-lg px-3 py-2.5
                        text-xs font-semibold
                        disabled:opacity-40
                        ${
                          category.active
                            ? "bg-danger/10 text-danger"
                            : "bg-sage/25 text-success"
                        }`}
                    >
                      <Power size={15} />

                      {category.active
                        ? "Deactivate"
                        : "Activate"}
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </>
        )}

        {/* Table Footer */}
        {hasLoaded && (
          <footer
            className="flex flex-wrap items-center
              justify-between gap-3 border-t
              border-border/70 px-5 py-4"
          >
            <p className="text-xs text-muted">
              Showing {filteredCategories.length} of{" "}
              {categories.length} categories
            </p>

            {(search ||
              statusFilter !== "all" ||
              sortBy !== "displayOrder") && (
              <button
                type="button"
                onClick={resetFilters}
                className="text-xs font-semibold
                  text-coffee hover:text-espresso"
              >
                Reset filters
              </button>
            )}
          </footer>
        )}
      </section>

      {/* Add / Edit Modal */}
      {formOpen && (
        <CategoryFormModal
          key={editingCategory?.id || "new-category"}
          category={editingCategory}
          onClose={closeForm}
          onSubmit={handleSave}
        />
      )}

      {/* Activation Confirmation Modal */}
      {confirmCategory && (
        <AdminModal
          open
          title={
            confirmCategory.active
              ? "Deactivate Category?"
              : "Activate Category?"
          }
          onClose={closeConfirmation}
          busy={statusUpdating}
          size="sm"
        >
          <div className="space-y-5">
            <div
              className={`flex h-14 w-14 items-center
                justify-center rounded-2xl
                ${
                  confirmCategory.active
                    ? "bg-danger/10 text-danger"
                    : "bg-sage/25 text-success"
                }`}
            >
              <Power size={26} />
            </div>

            <p className="text-sm leading-relaxed text-muted">
              Are you sure you want to{" "}
              {confirmCategory.active
                ? "deactivate"
                : "activate"}{" "}
              <strong className="text-espresso">
                {confirmCategory.name}
              </strong>
              ?
            </p>

            <div
              className="rounded-xl bg-cream p-4
                text-xs leading-relaxed text-muted"
            >
              {confirmCategory.active
                ? "This category and its products will be hidden from the public menu. Existing product records will not be deleted."
                : "This category will become visible again. Its active products can appear in the customer menu."}
            </div>

            {confirmationError && (
              <p
                role="alert"
                className="rounded-lg bg-danger/5
                  p-3 text-xs text-danger"
              >
                {confirmationError}
              </p>
            )}

            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={closeConfirmation}
                disabled={statusUpdating}
                className="rounded-xl border border-border
                  px-4 py-3 text-xs font-semibold
                  text-muted hover:bg-cream
                  disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleStatusChange}
                disabled={statusUpdating}
                className={`inline-flex items-center
                  justify-center gap-2 rounded-xl
                  px-4 py-3 text-xs font-semibold
                  text-white disabled:opacity-50
                  ${
                    confirmCategory.active
                      ? "bg-danger hover:opacity-90"
                      : "bg-success hover:opacity-90"
                  }`}
              >
                {statusUpdating && (
                  <LoaderCircle
                    size={16}
                    className="animate-spin motion-reduce:animate-none"
                  />
                )}

                {statusUpdating
                  ? "Updating..."
                  : confirmCategory.active
                    ? "Deactivate"
                    : "Activate"}
              </button>
            </div>
          </div>
        </AdminModal>
      )}
    </div>
  );
}
