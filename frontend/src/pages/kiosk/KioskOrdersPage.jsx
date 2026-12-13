import { Link } from "react-router-dom";

import {
  ClipboardList,
  Coffee,
  RefreshCw,
  Loader2,
  AlertCircle,
  ReceiptText,
} from "lucide-react";

import useKioskOrderStore from "../../store/kioskOrderStore";
import useTableSessionStore from "../../store/tableSessionStore";

import KioskOrderCard from "../../components/kiosk/KioskOrderCard";

export default function KioskOrdersPage() {
  const session = useTableSessionStore(
    (state) => state.session
  );

  const {
    orders,
    isLoading,
    hasLoaded,
    isPlacing,
    pendingRequest,
    error,
    fetchOrders,
    placeOrder,
  } = useKioskOrderStore();

  const validOrders = orders.filter(
    (order) => order.status !== "CANCELLED"
  );

  const total = validOrders.reduce(
    (sum, order) => sum + Number(order.totalAmount),
    0
  );

  return (
    <div className="mx-auto max-w-6xl space-y-6 pb-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C68E58]">
            Your table experience
          </p>

          <h1 className="mt-2 text-3xl font-semibold text-[#2D1B14] sm:text-4xl">
            My Table Orders
          </h1>

          <p className="mt-2 text-sm text-[#6F4E37]">
            Follow your order from our kitchen to your table.
          </p>
        </div>

        <button
          onClick={() => fetchOrders()}
          disabled={isLoading || isPlacing}
          className="flex min-h-12 items-center gap-2 rounded-xl border border-[#6F4E37]/20 bg-[#FFFCF8] px-4 text-sm font-medium text-[#6F4E37] disabled:opacity-50"
        >
          <RefreshCw
            size={18}
            className={isLoading ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {error && (
        <div
          role="alert"
          className="flex gap-3 rounded-2xl bg-red-50 p-4 text-sm text-red-800"
        >
          <AlertCircle size={21} className="shrink-0" />
          {error}
        </div>
      )}

      {pendingRequest && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5">
          <h2 className="font-semibold text-amber-900">
            Order confirmation required
          </h2>

          <p className="mt-2 text-sm text-amber-800">
            Confirm your previous request before creating
            another order.
          </p>

          <button
            disabled={isPlacing || isLoading}
            onClick={() => placeOrder()}
            className="mt-4 min-h-12 rounded-xl bg-[#6F4E37] px-5 font-medium text-white disabled:opacity-50"
          >
            {isPlacing ? "Confirming..." : "Retry Order"}
          </button>
        </div>
      )}

      {isLoading && !hasLoaded ? (
        <div className="flex min-h-64 flex-col items-center justify-center gap-4 text-[#6F4E37]">
          <Loader2 size={34} className="animate-spin" />
          Loading your orders...
        </div>
      ) : hasLoaded && orders.length === 0 ? (
        <div className="rounded-3xl bg-[#FFFCF8] px-6 py-16 text-center">
          <ClipboardList
            size={52}
            className="mx-auto text-[#C68E58]"
          />

          <h2 className="mt-5 text-xl font-semibold">
            No orders yet
          </h2>

          <p className="mt-3 text-sm text-[#6F4E37]">
            Discover something delicious from our menu.
          </p>

          <Link
            to="/kiosk/menu"
            className="mt-6 inline-flex min-h-12 items-center gap-2 rounded-xl bg-[#6F4E37] px-6 font-medium text-white"
          >
            <Coffee size={20} />
            Explore Menu
          </Link>
        </div>
      ) : (
        <div className="space-y-5">
          {orders.map((order) => (
            <KioskOrderCard key={order.id} order={order} />
          ))}
        </div>
      )}

      {validOrders.length > 0 && (
        <div className="rounded-3xl bg-[#2D1B14] p-6 text-white sm:p-8">
          <div className="flex items-center gap-3">
            <ReceiptText
              size={27}
              className="text-[#C68E58]"
            />

            <h2 className="text-xl font-semibold">
              Table Summary
            </h2>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-sm text-white/60">
                Current order total
              </p>

              <p className="mt-2 text-3xl font-semibold">
                LKR {total.toLocaleString("en-LK", {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </p>
            </div>

            <span className="text-sm text-white/70">
              {validOrders.length} order(s)
            </span>
          </div>

          {session?.status === "ACTIVE" && (
            <Link
              to="/kiosk/menu"
              className="mt-6 flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#C68E58] font-semibold text-[#2D1B14]"
            >
              <Coffee size={20} />
              Order More
            </Link>
          )}

          <p className="mt-4 text-center text-xs text-white/60">
            Bill requests will be enabled in the next stage.
          </p>
        </div>
      )}
    </div>
  );
}