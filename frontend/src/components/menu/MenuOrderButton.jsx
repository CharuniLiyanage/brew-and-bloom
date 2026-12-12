import {
  ShoppingBag,
  SlidersHorizontal,
  Layers,
  LoaderCircle,
  Ban,
} from "lucide-react";

export default function MenuOrderButton({
  product,
  customizable = false,
  configurationRequired = false,
  isStaffAccount = false,
  isAuthenticated = false,
  isAdding = false,
  disabled = false,
  onClick,
  className = "",
}) {
  const unavailable =
    product.available !== true ||
    product.active === false;

  let label = "Add to Cart";
  let Icon = ShoppingBag;

  if (unavailable) {
    label = "Unavailable";
    Icon = Ban;
  } else if (isStaffAccount) {
    label = "Customer Accounts Only";
    Icon = Ban;
  } else if (isAdding) {
    label = "Adding to Cart...";
    Icon = LoaderCircle;
  } else if (customizable) {
    label = "Customize";
    Icon = SlidersHorizontal;
  } else if (configurationRequired) {
    label = "Select Size";
    Icon = Layers;
  } else if (!isAuthenticated) {
    label = "Sign In to Add";
  }

  return (
    <button
      type="button"
      disabled={
        disabled ||
        unavailable ||
        isStaffAccount ||
        isAdding
      }
      onClick={onClick}
      className={`btn-primary w-full
        disabled:cursor-not-allowed
        ${className}`}
    >
      <Icon
        size={17}
        className={isAdding ? "animate-spin" : ""}
      />

      {label}
    </button>
  );
}