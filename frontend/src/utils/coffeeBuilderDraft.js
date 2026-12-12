const STORAGE_KEY = "brew-and-bloom-coffee-draft";
const DRAFT_VERSION = 1;
const DRAFT_LIFETIME = 30 * 60 * 1000;

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function isUuid(value) {
  return (
    typeof value === "string" &&
    UUID_PATTERN.test(value)
  );
}

function isValidDraft(draft) {
  if (!draft || typeof draft !== "object") {
    return false;
  }

  if (draft.version !== DRAFT_VERSION) {
    return false;
  }

  if (
    !Number.isFinite(draft.createdAt) ||
    draft.createdAt > Date.now() ||
    Date.now() - draft.createdAt >= DRAFT_LIFETIME
  ) {
    return false;
  }

  if (
    !isUuid(draft.productId) ||
    typeof draft.productSlug !== "string" ||
    !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(
      draft.productSlug
    ) ||
    draft.productSlug.length > 170
  ) {
    return false;
  }

  if (
    draft.productSizeId !== null &&
    !isUuid(draft.productSizeId)
  ) {
    return false;
  }

  if (
    !Array.isArray(draft.customizationOptionIds) ||
    draft.customizationOptionIds.length > 50 ||
    !draft.customizationOptionIds.every(isUuid) ||
    new Set(draft.customizationOptionIds).size !==
      draft.customizationOptionIds.length
  ) {
    return false;
  }

  if (
    !Number.isInteger(draft.quantity) ||
    draft.quantity < 1 ||
    draft.quantity > 20
  ) {
    return false;
  }

  if (
    typeof draft.specialInstructions !== "string" ||
    draft.specialInstructions.length > 500
  ) {
    return false;
  }

  return true;
}

export function clearCoffeeBuilderDraft() {
  try {
    sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    // Storage may be unavailable.
  }
}

export function saveCoffeeBuilderDraft(configuration) {
  const draft = {
    version: DRAFT_VERSION,
    createdAt: Date.now(),

    productId: configuration.productId,
    productSlug: configuration.productSlug,

    productSizeId:
      configuration.productSizeId || null,

    customizationOptionIds: [
      ...configuration.customizationOptionIds,
    ],

    quantity: configuration.quantity,

    specialInstructions:
      configuration.specialInstructions || "",
  };

  if (!isValidDraft(draft)) {
    clearCoffeeBuilderDraft();
    return false;
  }

  try {
    sessionStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(draft)
    );

    return true;
  } catch {
    clearCoffeeBuilderDraft();
    return false;
  }
}

export function readCoffeeBuilderDraft() {
  try {
    const stored = sessionStorage.getItem(STORAGE_KEY);

    if (!stored) {
      return null;
    }

    const draft = JSON.parse(stored);

    if (!isValidDraft(draft)) {
      clearCoffeeBuilderDraft();
      return null;
    }

    return draft;
  } catch {
    clearCoffeeBuilderDraft();
    return null;
  }
}

export function restoreCoffeeBuilderDraft({
  product,
  sizes,
  groups,
}) {
  const draft = readCoffeeBuilderDraft();

  if (!draft) {
    return null;
  }

  if (
    draft.productId !== product.id ||
    draft.productSlug !== product.slug
  ) {
    return null;
  }

  const restoredOptions = {};
  const savedIds = new Set(
    draft.customizationOptionIds
  );

  const restoredIds = new Set();

  let configurationChanged = false;

  // Restore only a currently available size.

  const restoredSize = sizes.find(
    (size) => size.id === draft.productSizeId
  );

  if (
    (draft.productSizeId && !restoredSize) ||
    (!draft.productSizeId && product.hasSizes)
  ) {
    configurationChanged = true;
  }

  // Restore only active and available options.

  for (const group of groups) {
    const matchingOptions = group.options
      .filter((option) => savedIds.has(option.id))
      .map((option) => option.id);

    const validOptions = matchingOptions.slice(
      0,
      group.maxSelections
    );

    restoredOptions[group.id] = validOptions;

    validOptions.forEach((id) => {
      restoredIds.add(id);
    });

    if (
      validOptions.length !== matchingOptions.length ||
      validOptions.length < group.minSelections
    ) {
      configurationChanged = true;
    }
  }

  if (restoredIds.size !== savedIds.size) {
    configurationChanged = true;
  }

  // Consume the draft once restoration is complete.

  clearCoffeeBuilderDraft();

  return {
    selectedSizeId: restoredSize?.id || null,

    selectedOptions: restoredOptions,

    quantity: draft.quantity,

    specialInstructions:
      draft.specialInstructions,

    configurationChanged,
  };
}