
import {
  useCallback,
  useEffect,
  useState,
} from "react";

import {
  SlidersHorizontal,
  Plus,
  Pencil,
  Power,
  Star,
  RefreshCw,
  Layers3,
  CheckCircle2,
  Search,
} from "lucide-react";

import AdminPageHeader from "../../components/admin/AdminPageHeader";
import AdminStatCard from "../../components/admin/AdminStatCard";
import AdminEntityForm from "../../components/admin/AdminEntityForm";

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
  orderField,
  priceField,
  activeField,
  availableField,
} from "../../components/admin/AdminManagementUI";

import {
  customizationGroupService,
  customizationOptionService,
} from "../../services/adminProductService";

const groupFields = [
  nameField(),
  descriptionField(),
  {
    name: "minSelections",
    label: "Minimum Selections",
    type: "number",
    integer: true,
    required: true,
    min: 0,
    max: 2147483647,
    defaultValue: 0,
  },
  {
    name: "maxSelections",
    label: "Maximum Selections",
    type: "number",
    integer: true,
    required: true,
    min: 0,
    max: 2147483647,
    defaultValue: 1,
  },
  orderField,
  activeField,
];

const optionFields = [
  nameField(),
  descriptionField(),
  priceField(
    "additionalPrice",
    "Additional Price (LKR)"
  ),
  orderField,
  imageField,
  {
    name: "defaultOption",
    label: "Default Option",
    type: "checkbox",
    defaultValue: false,
  },
  availableField,
  activeField,
];

export default function AdminCustomizationPage() {
  const [groups, setGroups] = useState([]);
  const [options, setOptions] = useState([]);

  const [selectedId, setSelectedId] = useState(null);

  const [loading, setLoading] = useState(true);
  const [loaded, setLoaded] = useState(false);
  const [optionsLoading, setOptionsLoading] = useState(false);

  const [error, setError] = useState("");
  const [optionsError, setOptionsError] = useState("");
  const [notice, setNotice] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const [editor, setEditor] = useState(null);
  const [confirmation, setConfirmation] = useState(null);

  const loadGroups = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const data =
        await customizationGroupService.getAll();

      setGroups(data);
      setLoaded(true);

      setSelectedId((previous) =>
        data.some((group) => group.id === previous)
          ? previous
          : data[0]?.id || null
      );
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadGroups();
  }, [loadGroups]);

  // Load options whenever the selected group changes.

  useEffect(() => {
    let cancelled = false;

    setOptions([]);
    setOptionsError("");

    if (!selectedId) {
      setOptionsLoading(false);
      return;
    }

    setOptionsLoading(true);

    customizationOptionService
      .getAll(selectedId)
      .then((data) => {
        if (!cancelled) setOptions(data);
      })
      .catch((err) => {
        if (!cancelled) {
          setOptionsError(errorMessage(err));
        }
      })
      .finally(() => {
        if (!cancelled) {
          setOptionsLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [selectedId]);

  const refreshOptions = async () => {
    if (!selectedId) return;

    setOptionsLoading(true);
    setOptionsError("");

    try {
      const data =
        await customizationOptionService.getAll(selectedId);

      setOptions(data);
    } catch (err) {
      setOptionsError(errorMessage(err));
    } finally {
      setOptionsLoading(false);
    }
  };

  useEffect(() => {
    if (!notice) return;

    const timer = setTimeout(
      () => setNotice(""),
      4500
    );

    return () => clearTimeout(timer);
  }, [notice]);

  const selectedGroup = groups.find(
    (group) => group.id === selectedId
  );

  const filteredGroups = groups
    .filter((group) => {
      const keyword = search.trim().toLowerCase();

      const matchesSearch =
        group.name.toLowerCase().includes(keyword) ||
        String(group.description || "")
          .toLowerCase()
          .includes(keyword);

      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "active" && group.active) ||
        (statusFilter === "inactive" && !group.active);

      return matchesSearch && matchesStatus;
    })
    .sort(
      (a, b) =>
        a.displayOrder - b.displayOrder ||
        a.name.localeCompare(b.name)
    );

  const totalOptions = groups.reduce(
    (total, group) =>
      total + (group.options?.length || 0),
    0
  );

  const disabled =
    loading ||
    optionsLoading ||
    Boolean(editor) ||
    Boolean(confirmation);

  const saveGroup = async (payload) => {
    if (editor.record) {
      await customizationGroupService.update(
        editor.record.id,
        payload
      );
    } else {
      const created =
        await customizationGroupService.create(payload);

      setSelectedId(created.id);
      setSearch("");
      setStatusFilter("all");
    }

    setNotice("Customization group saved successfully.");
    await loadGroups();
  };

  const saveOption = async (payload) => {
    const groupId = editor.groupId;

    if (editor.record) {
      await customizationOptionService.update(
        groupId,
        editor.record.id,
        payload
      );
    } else {
      await customizationOptionService.create(
        groupId,
        payload
      );
    }

    setNotice("Customization option saved successfully.");

    await loadGroups();
    await refreshOptions();
  };

  const ask = (message, action) => {
    setConfirmation({ message, action });
  };

  const validate = (payload) => {
    const errors = {};

    if (
      editor.type === "group" &&
      payload.maxSelections < payload.minSelections
    ) {
      errors.maxSelections =
        "Maximum selections must be at least the minimum.";
    }

    if (
      editor.type === "option" &&
      payload.defaultOption &&
      (!payload.active || !payload.available)
    ) {
      errors.defaultOption =
        "Default options must be active and available.";
    }

    return errors;
  };

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Customization"
        eyebrow="Menu Management"
        description="Manage customization groups, options and additional prices."
        icon={SlidersHorizontal}
        actionLabel="Add Group"
        actionIcon={Plus}
        actionDisabled={disabled}
        onAction={() =>
          setEditor({
            type: "group",
            record: null,
          })
        }
      >
        <ActionButton
          icon={RefreshCw}
          disabled={disabled}
          onClick={async () => {
            await loadGroups();
            await refreshOptions();
          }}
        >
          Refresh
        </ActionButton>
      </AdminPageHeader>

      <ErrorBanner
        message={error}
        onRetry={loadGroups}
      />

      {notice && (
        <div
          role="status"
          className="rounded-xl bg-sage/20
            p-4 text-xs text-success"
        >
          {notice}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <AdminStatCard
          title="Total Groups"
          value={loaded ? groups.length : null}
          icon={Layers3}
          description="All customization groups"
          variant="coffee"
          loading={loading && !loaded}
        />

        <AdminStatCard
          title="Active Groups"
          value={
            loaded
              ? groups.filter((group) => group.active).length
              : null
          }
          icon={CheckCircle2}
          description="Enabled customization groups"
          variant="sage"
          loading={loading && !loaded}
        />

        <AdminStatCard
          title="Total Options"
          value={loaded ? totalOptions : null}
          icon={SlidersHorizontal}
          description="Options across all groups"
          variant="caramel"
          loading={loading && !loaded}
        />
      </div>

      {/* Group Filters */}

      <div
        className="flex flex-col gap-3 rounded-xl
          border border-border bg-soft-white
          p-4 sm:flex-row"
      >
        <div className="relative flex-1">
          <Search
            size={17}
            className="absolute left-4 top-1/2
              -translate-y-1/2 text-coffee-light"
          />

          <input
            type="search"
            aria-label="Search customization groups"
            placeholder="Search groups..."
            value={search}
            onChange={(event) =>
              setSearch(event.target.value)
            }
            className="input-field pl-11"
          />
        </div>

        <select
          aria-label="Filter customization groups"
          value={statusFilter}
          onChange={(event) =>
            setStatusFilter(event.target.value)
          }
          className="input-field sm:w-44"
        >
          <option value="all">All statuses</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
      </div>

      {/* Group Cards */}

      {loading && !loaded ? (
        <LoadingState />
      ) : !loaded ? (
        <EmptyState title="Group data unavailable" />
      ) : filteredGroups.length === 0 ? (
        <EmptyState title="No matching groups" />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filteredGroups.map((group) => (
            <article
              key={group.id}
              className={`space-y-4 rounded-2xl
                border bg-soft-white p-5 shadow-soft
                ${
                  selectedId === group.id
                    ? "border-coffee ring-1 ring-coffee"
                    : "border-border"
                }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div
                  className="flex h-11 w-11 items-center
                    justify-center rounded-xl
                    bg-cream text-coffee"
                >
                  <SlidersHorizontal size={22} />
                </div>

                <StatusPill value={group.active} />
              </div>

              <div>
                <h3 className="text-base font-semibold">
                  {group.name}
                </h3>

                <p className="mt-1 line-clamp-2 text-xs text-muted">
                  {group.description ||
                    "No description provided."}
                </p>
              </div>

              <div
                className="grid grid-cols-2 gap-2
                  rounded-xl bg-cream/60 p-3"
              >
                <div>
                  <p className="text-[10px] text-muted">
                    Selection Limit
                  </p>

                  <p className="mt-1 text-sm font-semibold">
                    {group.minSelections}
                    {" – "}
                    {group.maxSelections}
                  </p>
                </div>

                <div>
                  <p className="text-[10px] text-muted">
                    Options
                  </p>

                  <p className="mt-1 text-sm font-semibold">
                    {group.options?.length || 0}
                  </p>
                </div>
              </div>

              <p className="text-[11px] text-muted">
                Display order: {group.displayOrder}
              </p>

              <div className="flex flex-wrap gap-2">
                <ActionButton
                  icon={Pencil}
                  disabled={disabled}
                  onClick={() =>
                    setEditor({
                      type: "group",
                      record: group,
                    })
                  }
                >
                  Edit
                </ActionButton>

                <ActionButton
                  icon={Power}
                  danger={group.active}
                  disabled={disabled}
                  onClick={() =>
                    ask(
                      `${group.active ? "Deactivate" : "Activate"} ${group.name}?`,
                      () =>
                        group.active
                          ? customizationGroupService.deactivate(group.id)
                          : customizationGroupService.activate(group.id)
                    )
                  }
                >
                  {group.active
                    ? "Deactivate"
                    : "Activate"}
                </ActionButton>
              </div>

              <button
                type="button"
                disabled={disabled}
                onClick={() => setSelectedId(group.id)}
                className={`w-full rounded-xl px-4 py-3
                  text-xs font-semibold transition
                  disabled:opacity-50
                  ${
                    selectedId === group.id
                      ? "bg-coffee text-white"
                      : "bg-cream text-coffee hover:bg-border"
                  }`}
              >
                {selectedId === group.id
                  ? "Viewing Options"
                  : "Manage Options"}
              </button>
            </article>
          ))}
        </div>
      )}

      {/* Selected Group Options */}

      {selectedGroup && (
        <section
          className="space-y-5 rounded-2xl
            border border-border bg-soft-white
            p-4 sm:p-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold">
                {selectedGroup.name} Options
              </h2>

              <p className="mt-1 text-xs text-muted">
                Manage choices, additional prices and default options.
              </p>
            </div>

            <button
              type="button"
              disabled={disabled}
              onClick={() =>
                setEditor({
                  type: "option",
                  record: null,
                  groupId: selectedId,
                })
              }
              className="btn-primary"
            >
              <Plus size={16} />
              Add Option
            </button>
          </div>

          <ErrorBanner
            message={optionsError}
            onRetry={refreshOptions}
          />

          {optionsLoading ? (
            <LoadingState />
          ) : optionsError ? (
            <EmptyState title="Options unavailable" />
          ) : options.length === 0 ? (
            <EmptyState
              title="No options in this group"
              description="Create an option to make this group useful."
            />
          ) : (
            <div className="divide-y divide-border">
              {[...options]
                .sort(
                  (a, b) =>
                    a.displayOrder - b.displayOrder ||
                    a.name.localeCompare(b.name)
                )
                .map((option) => (
                  <article
                    key={option.id}
                    className="flex flex-col gap-4 py-5
                      xl:flex-row xl:items-center"
                  >
                    <div className="flex min-w-0 flex-1 gap-3">
                      <EntityImage
                        src={option.imageUrl}
                        alt={option.name}
                        className="h-14 w-14"
                      />

                      <div className="min-w-0 flex-1">
                        <h3 className="text-sm font-semibold">
                          {option.name}
                        </h3>

                        <p className="mt-1 text-xs text-muted">
                          {Number(option.additionalPrice) === 0
                            ? "No additional charge"
                            : `+ ${formatPrice(option.additionalPrice)}`}
                        </p>

                        {option.description && (
                          <p className="mt-1 text-xs text-muted">
                            {option.description}
                          </p>
                        )}

                        <p className="mt-1 text-[10px] text-muted">
                          Order: {option.displayOrder}
                        </p>

                        <div className="mt-2 flex flex-wrap gap-2">
                          <StatusPill value={option.active} />

                          <StatusPill
                            value={option.available}
                            positive="Available"
                            negative="Unavailable"
                          />

                          {option.defaultOption && (
                            <span
                              className="rounded-full bg-caramel/20
                                px-3 py-1 text-[10px]
                                font-semibold text-coffee"
                            >
                              Default
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <ActionButton
                        icon={Pencil}
                        disabled={disabled}
                        onClick={() =>
                          setEditor({
                            type: "option",
                            record: option,
                            groupId: selectedId,
                          })
                        }
                      >
                        Edit
                      </ActionButton>

                      <ActionButton
                        icon={Power}
                        danger={option.active}
                        disabled={disabled}
                        onClick={() =>
                          ask(
                            `Change active status of ${option.name}?`,
                            () =>
                              option.active
                                ? customizationOptionService.deactivate(
                                    selectedId,
                                    option.id
                                  )
                                : customizationOptionService.activate(
                                    selectedId,
                                    option.id
                                  )
                          )
                        }
                      >
                        {option.active
                          ? "Deactivate"
                          : "Activate"}
                      </ActionButton>

                      <ActionButton
                        disabled={disabled}
                        onClick={() =>
                          ask(
                            `Change availability of ${option.name}?`,
                            () =>
                              customizationOptionService.setAvailability(
                                selectedId,
                                option.id,
                                !option.available
                              )
                          )
                        }
                      >
                        {option.available
                          ? "Disable"
                          : "Enable"}
                      </ActionButton>

                      {(option.defaultOption ||
                        (option.active && option.available)) && (
                        <ActionButton
                          icon={Star}
                          disabled={disabled}
                          onClick={() =>
                            ask(
                              `Change default status of ${option.name}?`,
                              () =>
                                customizationOptionService.setDefault(
                                  selectedId,
                                  option.id,
                                  !option.defaultOption
                                )
                            )
                          }
                        >
                          {option.defaultOption
                            ? "Remove Default"
                            : "Set Default"}
                        </ActionButton>
                      )}
                    </div>
                  </article>
                ))}
            </div>
          )}
        </section>
      )}

      {editor && (
        <AdminEntityForm
        imageType="CUSTOMIZATION_OPTION"
          title={
            editor.type === "group"
              ? editor.record
                ? "Edit Customization Group"
                : "Add Customization Group"
              : editor.record
                ? "Edit Customization Option"
                : "Add Customization Option"
          }
          fields={
            editor.type === "group"
              ? groupFields
              : optionFields
          }
          initialValues={editor.record || {}}
          onSubmit={
            editor.type === "group"
              ? saveGroup
              : saveOption
          }
          onClose={() => setEditor(null)}
          validate={validate}
        />
      )}

      {confirmation && (
        <ConfirmAction
          message={confirmation.message}
          onClose={() => setConfirmation(null)}
          onConfirm={async () => {
            await confirmation.action();

            setNotice("Status updated successfully.");

            await loadGroups();
            await refreshOptions();
          }}
        />
      )}
    </div>
  );
}
