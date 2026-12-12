import { Link } from "react-router-dom";
import { ShoppingBag } from "lucide-react";

import useCartStore from "../../store/cartStore";

export default function CartButton({
  isLoggedIn = false,
  isCustomer = false,
  className = "",
  onClick,
}) {
  const totalQuantity = useCartStore(
    (state) => state.cart?.totalQuantity ?? 0
  );

  const hasLoaded = useCartStore(
    (state) => state.hasLoaded
  );

  const needsRefresh = useCartStore(
    (state) => state.needsRefresh
  );

  // Hide cart for authenticated admin and staff users.

  if (isLoggedIn && !isCustomer) {
    return null;
  }

  const showQuantity =
    isCustomer &&
    hasLoaded &&
    !needsRefresh &&
    totalQuantity > 0;

  const displayQuantity =
    totalQuantity > 99 ? "99+" : totalQuantity;

  const accessibleLabel = showQuantity
    ? `Shopping cart, ${totalQuantity} ${
        totalQuantity === 1 ? "item" : "items"
      }`
    : "Shopping cart";

  return (
    <Link
      to="/cart"
      aria-label={accessibleLabel}
      title={accessibleLabel}
      onClick={onClick}
      className={`relative shrink-0 ${className}`}
    >
      <ShoppingBag
        size={21}
        strokeWidth={1.7}
        aria-hidden="true"
      />

      {showQuantity && (
        <span
          aria-hidden="true"
          className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-caramel px-1 text-[10px] font-semibold leading-none text-espresso shadow-sm"
        >
          {displayQuantity}
        </span>
      )}
    </Link>
  );
}