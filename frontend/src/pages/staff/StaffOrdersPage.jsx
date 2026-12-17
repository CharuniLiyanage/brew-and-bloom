import { useCallback, useEffect, useRef, useState } from "react";

import {
  ClipboardList,
  RefreshCw,
  Coffee,
  Loader2,
  AlertCircle,
} from "lucide-react";

import useAuthStore from "../../store/authStore";
import staffOrderService from "../../services/staffOrderService";

const STATUSES = [
  "PENDING",
  "CONFIRMED",
  "PREPARING",
  "READY",
  "SERVED",
  "COMPLETED",
  "CANCELLED",
];

const TRANSITIONS = {
  PENDING: {
    next: "CONFIRMED",
    label: "Confirm Order",
    roles: ["ADMIN", "CASHIER", "BARISTA", "WAITER"],
  },
  CONFIRMED: {
    next: "PREPARING",
    label: "Start Preparing",
    roles: ["ADMIN", "CASHIER", "BARISTA", "WAITER"],
  },
  PREPARING: {
    next: "READY",
    label: "Mark as Ready",
    roles: ["ADMIN", "CASHIER", "BARISTA", "WAITER"],
  },
  READY: {
    next: "SERVED",
    label: "Mark as Served",
    roles: ["ADMIN", "CASHIER", "BARISTA", "WAITER"],
  },
};

const STATUS_CLASSES = {
  PENDING: "bg-amber-100 text-amber-800",
  CONFIRMED: "bg-blue-100 text-blue-800",
  PREPARING: "bg-orange-100 text-orange-800",
  READY: "bg-purple-100 text-purple-800",
  SERVED: "bg-green-100 text-green-800",
  COMPLETED: "bg-[#9CAF88]/25 text-[#36552B]",
  CANCELLED: "bg-red-100 text-red-800",
};

function money(value) {
  return Number(value ?? 0).toLocaleString("en-LK", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export default function StaffOrdersPage() {
  const user = useAuthStore((state) => state.user);
  const accessToken = useAuthStore((state) => state.accessToken);

  const [orders, setOrders] = useState([]);
  const [filter, setFilter] = useState("ACTIVE");
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState("");
  const [cancelId, setCancelId] = useState(null);
  const [reason, setReason] = useState("");

  const mounted = useRef(false);
  const fetching = useRef(false);
  const mutationLock = useRef(false);
  const version = useRef(0);

  const sameAuth = useCallback(() => {
    return (
      mounted.current &&
      useAuthStore.getState().accessToken === accessToken
    );
  }, [accessToken]);

  const loadOrders = useCallback(async () => {
    if (fetching.current || mutationLock.current) return;

    fetching.current = true;
    const currentVersion = ++version.current;

    try {
      const result = await staffOrderService.getOrders();

      if (!Array.isArray(result)) {
        throw new Error("Invalid order response.");
      }

      if (sameAuth() && version.current === currentVersion) {
        setOrders(result);
        setError("");
      }
    } catch (err) {
      if (sameAuth() && version.current === currentVersion) {
        setError(
          err.response?.data?.message ||
          err.message ||
          "Unable to load orders."
        );
      }
    } finally {
      fetching.current = false;

      if (sameAuth()) setLoading(false);
    }
  }, [sameAuth]);

  useEffect(() => {
    mounted.current = true;
    loadOrders();

    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        loadOrders();
      }
    }, 10000);

    return () => {
      mounted.current = false;
      version.current++;
      window.clearInterval(timer);
    };
  }, [loadOrders]);

  async function performAction(orderId, action) {
    if (mutationLock.current) return false;

    mutationLock.current = true;
    version.current++;

    setBusyId(orderId);
    setError("");

    try {
      const updated = await action();

      if (!sameAuth()) return false;

      if (updated?.id !== orderId) {
        throw new Error("Invalid order update response.");
      }

      setOrders((previous) =>
        previous.map((order) =>
          order.id === updated.id ? updated : order
        )
      );

      return true;
    } catch (err) {
      if (sameAuth()) {
        setError(
          err.response?.data?.message ||
          "Order update could not be confirmed. Refresh before retrying."
        );
      }

      return false;
    } finally {
      mutationLock.current = false;

      if (sameAuth()) {
        setBusyId(null);
      }
    }
  }

  async function handleStatus(order, transition) {
    if (!transition.roles.includes(user?.role)) return;

    await performAction(order.id, () =>
      staffOrderService.updateStatus(
        order.id,
        transition.next
      )
    );
  }

  async function handleCancel(orderId) {
    if (
      !["ADMIN", "CASHIER"].includes(user?.role) ||
      !reason.trim() ||
      reason.trim().length > 500
    ) {
      return;
    }

    const success = await performAction(orderId, () =>
      staffOrderService.cancelOrder(
        orderId,
        reason.trim()
      )
    );

    if (success) {
      setCancelId(null);
      setReason("");
    }
  }

  const visibleOrders = orders.filter((order) => {
    if (filter === "ALL") return true;

    if (filter === "ACTIVE") {
      return !["COMPLETED", "CANCELLED"].includes(
        order.status
      );
    }

    return order.status === filter;
  });

  return (
    <div className="space-y-6 text-[#2D1B14]">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-[#A67B5B]">
            Daily Operations
          </p>

          <h1 className="mt-2 text-2xl font-semibold sm:text-3xl">
            Order Management
          </h1>

          <p className="mt-2 text-sm text-[#6F4E37]">
            Monitor and manage smart table orders.
          </p>
        </div>

        <button
          type="button"
          onClick={loadOrders}
          disabled={Boolean(busyId)}
          className="flex min-h-12 items-center gap-2 rounded-xl border border-[#6F4E37]/20 bg-[#FFFCF8] px-5 text-sm font-medium"
        >
          <RefreshCw size={18} />
          Refresh Orders
        </button>
      </header>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {["PENDING", "PREPARING", "READY", "SERVED"].map(
          (status) => (
            <button
              key={status}
              type="button"
              onClick={() => setFilter(status)}
              className="rounded-2xl border border-[#6F4E37]/10 bg-[#FFFCF8] p-5 text-left shadow-sm"
            >
              <p className="text-xs font-medium text-[#6F4E37]">
                {status}
              </p>

              <p className="mt-2 text-3xl font-semibold">
                {
                  orders.filter(
                    (order) => order.status === status
                  ).length
                }
              </p>
            </button>
          )
        )}
      </div>

      <div className="flex flex-wrap gap-2">
        {["ACTIVE", "ALL", ...STATUSES].map((status) => (
          <button
            key={status}
            type="button"
            onClick={() => setFilter(status)}
            className={`rounded-xl px-4 py-3 text-xs font-medium ${
              filter === status
                ? "bg-[#6F4E37] text-white"
                : "bg-[#FFFCF8] text-[#6F4E37]"
            }`}
          >
            {status}
          </button>
        ))}
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl bg-red-50 p-4 text-sm text-red-700"
        >
          <AlertCircle size={20} className="shrink-0" />
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex min-h-64 items-center justify-center">
          <Loader2 className="animate-spin" size={35} />
        </div>
      ) : visibleOrders.length === 0 ? (
        <div className="rounded-3xl bg-[#FFFCF8] p-12 text-center">
          <ClipboardList
            size={45}
            className="mx-auto text-[#A67B5B]"
          />

          <h2 className="mt-4 text-lg font-semibold">
            No orders found
          </h2>
        </div>
      ) : (
        <div className="grid gap-5 xl:grid-cols-2">
          {visibleOrders.map((order) => {
            const transition = TRANSITIONS[order.status];

            const canUpdate =
              transition?.roles.includes(user?.role);

            const canCancel =
              ["ADMIN", "CASHIER"].includes(user?.role) &&
              ["PENDING", "CONFIRMED"].includes(order.status);

            return (
              <article
                key={order.id}
                className="rounded-3xl border border-[#6F4E37]/10 bg-[#FFFCF8] p-5 shadow-sm sm:p-6"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="text-xl font-semibold">
                      Table {order.tableNumber}
                    </h2>

                    <p className="mt-1 text-xs text-[#A67B5B]">
                      Order #{order.orderNumber.slice(-8)}
                    </p>

                    <p className="mt-1 text-xs text-[#6F4E37]">
                      {new Date(order.createdAt).toLocaleString(
                        "en-LK",
                        { timeZone: "Asia/Colombo" }
                      )}
                    </p>
                  </div>

                  <span
                    className={`rounded-full px-3 py-2 text-xs font-semibold ${
                      STATUS_CLASSES[order.status] || ""
                    }`}
                  >
                    {order.status}
                  </span>
                </div>

                <div className="my-5 divide-y divide-[#6F4E37]/10 border-y border-[#6F4E37]/10">
                  {order.items.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-start gap-3 py-4"
                    >
                      {item.productImageUrl ? (
                        <img
                          src={item.productImageUrl}
                          alt={item.productName}
                          className="h-16 w-16 shrink-0 rounded-xl object-cover"
                        />
                      ) : (
                        <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-[#F5EFE6]">
                          <Coffee size={25} />
                        </div>
                      )}

                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold">
                          {item.productName} × {item.quantity}
                        </p>

                        <p className="mt-1 text-xs text-[#6F4E37]">
                          {item.sizeName}
                        </p>

                        {item.selectedCustomizations?.map(
                          (option) => (
                            <p
                              key={option.id}
                              className="mt-1 text-xs text-[#6F4E37]"
                            >
                              + {option.optionName}
                            </p>
                          )
                        )}

                        {item.specialInstructions && (
                          <p className="mt-2 rounded-lg bg-amber-50 p-2 text-xs text-amber-900">
                            Note: {item.specialInstructions}
                          </p>
                        )}
                      </div>

                      <p className="text-sm font-semibold">
                        {money(item.totalPrice)}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="flex justify-between font-semibold">
                  <span>Total</span>
                  <span>LKR {money(order.totalAmount)}</span>
                </div>

                {order.cancellationReason && (
                  <p className="mt-4 text-sm text-red-700">
                    Cancelled: {order.cancellationReason}
                  </p>
                )}

                {canUpdate && (
                  <button
                    type="button"
                    disabled={Boolean(busyId)}
                    onClick={() =>
                      handleStatus(order, transition)
                    }
                    className="mt-5 flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#6F4E37] font-medium text-white disabled:opacity-50"
                  >
                    {busyId === order.id && (
                      <Loader2
                        size={18}
                        className="animate-spin"
                      />
                    )}

                    {transition.label}
                  </button>
                )}

                {canCancel && cancelId !== order.id && (
                  <button
                    type="button"
                    disabled={Boolean(busyId)}
                    onClick={() => {
                      setCancelId(order.id);
                      setReason("");
                    }}
                    className="mt-3 min-h-11 w-full rounded-xl border border-red-200 text-sm font-medium text-red-700"
                  >
                    Cancel Order
                  </button>
                )}

                {canCancel && cancelId === order.id && (
                  <div className="mt-4 space-y-3 rounded-xl bg-red-50 p-4">
                    <label className="text-sm font-medium">
                      Cancellation reason
                    </label>

                    <textarea
                      value={reason}
                      maxLength={500}
                      disabled={Boolean(busyId)}
                      onChange={(event) =>
                        setReason(event.target.value)
                      }
                      className="w-full rounded-lg border border-red-200 bg-white p-3 text-sm"
                    />

                    <div className="flex gap-2">
                      <button
                        type="button"
                        disabled={
                          !reason.trim() || Boolean(busyId)
                        }
                        onClick={() => handleCancel(order.id)}
                        className="flex-1 rounded-lg bg-red-700 p-3 text-sm text-white disabled:opacity-50"
                      >
                        Confirm Cancellation
                      </button>

                      <button
                        type="button"
                        disabled={Boolean(busyId)}
                        onClick={() => {
                          setCancelId(null);
                          setReason("");
                        }}
                        className="rounded-lg bg-white px-4 text-sm"
                      >
                        Back
                      </button>
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}