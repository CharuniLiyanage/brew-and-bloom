
import {
  useCallback,
  useEffect,
  useState,
} from "react";

import {
  Plus,
  Pencil,
  Power,
  Star,
  RefreshCw,
} from "lucide-react";

import AdminEntityForm from "../AdminEntityForm";

import {
  ActionButton,
  StatusPill,
  LoadingState,
  EmptyState,
  ErrorBanner,
  ConfirmAction,
  errorMessage,
  formatPrice,
  nameField,
  priceField,
  orderField,
  activeField,
  availableField,
} from "../AdminManagementUI";

import {
  productSizeService,
  productCustomizationService,
  customizationGroupService,
} from "../../../services/adminProductService";

const sizeFields = [
  nameField(50),
  {
    name: "volumeMl",
    label: "Volume (ml)",
    type: "number",
    integer: true,
    min: 1,
    max: 2147483647,
  },
  priceField(),
  orderField,
  {
    name: "defaultSize",
    label: "Default Size",
    type: "checkbox",
    defaultValue: false,
  },
  availableField,
];

export default function ProductConfiguration({
  product,
  onChanged,
}) {
  const [tab, setTab] = useState("sizes");

  const [sizes, setSizes] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [groups, setGroups] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [editor, setEditor] = useState(null);
  const [confirmation, setConfirmation] = useState(null);

  const productId = product.id;

  const load = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const [sizeData, assignmentData, groupData] =
        await Promise.all([
          productSizeService.getAll(productId),
          productCustomizationService.getAll(productId),
          customizationGroupService.getAll(),
        ]);

      setSizes(sizeData);
      setAssignments(assignmentData);
      setGroups(groupData);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [productId]);

  useEffect(() => {
    load();
  }, [load]);

  const afterMutation = async () => {
    setNotice("Configuration updated successfully.");
    await load();
    await onChanged?.();
  };

  const saveSize = async (payload) => {
    if (editor.record) {
      await productSizeService.update(
        productId,
        editor.record.id,
        payload
      );
    } else {
      await productSizeService.create(
        productId,
        payload
      );
    }

    await afterMutation();
  };

  const saveAssignment = async (payload) => {
    if (editor.record) {
      await productCustomizationService.update(
        productId,
        editor.record.id,
        payload
      );
    } else {
      await productCustomizationService.create(
        productId,
        payload
      );
    }

    await afterMutation();
  };

  const ask = (message, action) => {
    setConfirmation({
      message,
      action,
    });
  };

  const assignmentFields = [
    {
      name: "customizationGroupId",
      label: "Customization Group",
      type: "select",
      required: true,
      fullWidth: true,
      disabled: Boolean(editor?.record),
      options: groups
        .filter(
          (group) =>
            group.id === editor?.record?.customizationGroupId ||
            (
              group.active &&
              !assignments.some(
                (assignment) =>
                  assignment.customizationGroupId === group.id
              )
            )
        )
        .map((group) => ({
          value: group.id,
          label: group.name,
        })),
    },
    orderField,
    activeField,
  ];

  const disabled =
    loading || Boolean(editor) || Boolean(confirmation);

  return (
    <section
      className="space-y-5 rounded-2xl
        border border-border bg-soft-white p-4 sm:p-6"
    >
      <div>
        <h2 className="text-lg font-semibold">
          Configure {product.name}
        </h2>

        <p className="mt-1 text-xs text-muted">
          Manage sizes and customization groups for this product.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {[
          ["sizes", "Product Sizes"],
          ["groups", "Customization Groups"],
        ].map(([value, label]) => (
          <button
            key={value}
            type="button"
            onClick={() => setTab(value)}
            className={`rounded-xl px-4 py-3
              text-xs font-semibold transition
              ${
                tab === value
                  ? "bg-coffee text-white"
                  : "bg-cream text-coffee"
              }`}
          >
            {label}
          </button>
        ))}
      </div>

      {notice && (
        <p role="status" className="text-xs text-success">
          {notice}
        </p>
      )}

      <ErrorBanner message={error} onRetry={load} />

      <div className="flex flex-wrap justify-between gap-2">
        <ActionButton
          icon={RefreshCw}
          onClick={load}
          disabled={disabled}
        >
          Refresh
        </ActionButton>

        <button
          type="button"
          disabled={disabled || Boolean(error)}
          onClick={() =>
            setEditor({
              type: tab,
              record: null,
            })
          }
          className="btn-primary"
        >
          <Plus size={16} />
          {tab === "sizes" ? "Add Size" : "Assign Group"}
        </button>
      </div>

      {loading ? (
        <LoadingState />
      ) : tab === "sizes" ? (
        sizes.length === 0 ? (
          <EmptyState
            title="No product sizes"
            description="This product currently uses its base price."
          />
        ) : (
          <div className="divide-y divide-border">
            {sizes.map((size) => (
              <div
                key={size.id}
                className="flex flex-wrap items-center
                  justify-between gap-4 py-4"
              >
                <div className="min-w-0 flex-1">
                  <h3 className="text-sm font-semibold">
                    {size.name}
                  </h3>

                  <p className="mt-1 text-xs text-muted">
                    {size.volumeMl
                      ? `${size.volumeMl} ml · `
                      : ""}
                    {formatPrice(size.price)}
                    {" · Order "}{size.displayOrder}
                  </p>

                  <div className="mt-2 flex flex-wrap gap-2">
                    <StatusPill
                      value={size.available}
                      positive="Available"
                      negative="Unavailable"
                    />

                    {size.defaultSize && (
                      <span className="text-xs text-coffee">
                        Default size
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  <ActionButton
                    icon={Pencil}
                    disabled={disabled}
                    onClick={() =>
                      setEditor({
                        type: "sizes",
                        record: size,
                      })
                    }
                  >
                    Edit
                  </ActionButton>

                  <ActionButton
                    icon={Power}
                    disabled={disabled}
                    onClick={() =>
                      ask(
                        `Change availability of ${size.name}?`,
                        () =>
                          productSizeService.setAvailability(
                            productId,
                            size.id,
                            !size.available
                          )
                      )
                    }
                  >
                    {size.available ? "Disable" : "Enable"}
                  </ActionButton>

                  {!size.defaultSize && size.available && (
                    <ActionButton
                      icon={Star}
                      disabled={disabled}
                      onClick={() =>
                        ask(
                          `Set ${size.name} as the default size?`,
                          () =>
                            productSizeService.setDefault(
                              productId,
                              size.id
                            )
                        )
                      }
                    >
                      Set Default
                    </ActionButton>
                  )}
                </div>
              </div>
            ))}
          </div>
        )
      ) : assignments.length === 0 ? (
        <EmptyState
          title="No customization groups assigned"
          description="Assign a group to allow product customization."
        />
      ) : (
        <div className="divide-y divide-border">
          {assignments.map((assignment) => {
            const group =
              assignment.customizationGroup ||
              groups.find(
                (item) =>
                  item.id === assignment.customizationGroupId
              );

            return (
              <div
                key={assignment.id}
                className="flex flex-wrap items-center
                  justify-between gap-4 py-4"
              >
                <div className="flex-1">
                  <h3 className="text-sm font-semibold">
                    {group?.name || "Customization Group"}
                  </h3>

                  <p className="mt-1 text-xs text-muted">
                    Select {group?.minSelections ?? 0}
                    {" – "}
                    {group?.maxSelections ?? 0}
                    {" · Order "}{assignment.displayOrder}
                  </p>

                  <div className="mt-2">
                    <StatusPill value={assignment.active} />
                  </div>

                  {group && !group.active && (
                    <p className="mt-2 text-xs text-danger">
                      The assigned group is inactive.
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap gap-2">
                  <ActionButton
                    icon={Pencil}
                    disabled={disabled}
                    onClick={() =>
                      setEditor({
                        type: "groups",
                        record: assignment,
                      })
                    }
                  >
                    Edit
                  </ActionButton>

                  <ActionButton
                    icon={Power}
                    disabled={disabled}
                    onClick={() =>
                      ask(
                        `Change assignment status for ${group?.name || "this group"}?`,
                        () =>
                          assignment.active
                            ? productCustomizationService.deactivate(
                                productId,
                                assignment.id
                              )
                            : productCustomizationService.activate(
                                productId,
                                assignment.id
                              )
                      )
                    }
                  >
                    {assignment.active
                      ? "Deactivate"
                      : "Activate"}
                  </ActionButton>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {editor && (
        <AdminEntityForm
          title={
            editor.type === "sizes"
              ? editor.record
                ? "Edit Product Size"
                : "Add Product Size"
              : editor.record
                ? "Edit Group Assignment"
                : "Assign Customization Group"
          }
          fields={
            editor.type === "sizes"
              ? sizeFields
              : assignmentFields
          }
          initialValues={editor.record || {}}
          onClose={() => setEditor(null)}
          onSubmit={
            editor.type === "sizes"
              ? saveSize
              : saveAssignment
          }
          validate={(payload) =>
            editor.type === "sizes" &&
            payload.defaultSize &&
            !payload.available
              ? {
                  defaultSize:
                    "The default size must be available.",
                }
              : {}
          }
        />
      )}

      {confirmation && (
        <ConfirmAction
          message={confirmation.message}
          onClose={() => setConfirmation(null)}
          onConfirm={async () => {
            await confirmation.action();
            await afterMutation();
          }}
        />
      )}
    </section>
  );
}
