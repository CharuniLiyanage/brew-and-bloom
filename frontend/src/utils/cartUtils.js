export function formatCartPrice(value) {
  if (
    value == null ||
    !Number.isFinite(Number(value))
  ) {
    return "—";
  }

  return `Rs. ${Number(value).toLocaleString("en-LK", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function getCartErrorMessage(
  error,
  fallback = "Something went wrong. Please try again."
) {
  const validationErrors =
    error?.response?.data?.validationErrors;

  if (
    validationErrors &&
    typeof validationErrors === "object"
  ) {
    const messages = Object.values(
      validationErrors
    ).flat();

    if (messages.length > 0) {
      return messages.join(" ");
    }
  }

  return (
    error?.response?.data?.message ||
    fallback
  );
}

export function groupCartCustomizations(options = []) {
  return options.reduce((groups, option) => {
    const groupName =
      option.groupName || "Customization";

    if (!groups[groupName]) {
      groups[groupName] = [];
    }

    groups[groupName].push(option);

    return groups;
  }, Object.create(null));
}