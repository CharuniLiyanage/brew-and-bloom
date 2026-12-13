import { useEffect } from "react";
import { Link, Navigate } from "react-router-dom";

import {
  Coffee,
  ReceiptText,
  Clock3,
  Loader2,
  RefreshCw,
  ArrowLeft,
  AlertCircle,
} from "lucide-react";

import useKioskBillStore from "../../store/kioskBillStore";
import useTableSessionStore from "../../store/tableSessionStore";

function money(value) {
  return Number(value ?? 0).toLocaleString("en-LK", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export default function KioskBillPage() {
  const session = useTableSessionStore(
    (state) => state.session
  );

  const {
    bill,
    isLoading,
    isRequesting,
    error,
    fetchBill,
  } = useKioskBillStore();

  useEffect(() => {
    if (
      session?.status === "BILL_REQUESTED" &&
      !isRequesting
    ) {
      fetchBill();
    }
  }, [
    session?.id,
    session?.status,
    isRequesting,
    fetchBill,
  ]);

  if (session?.status !== "BILL_REQUESTED") {
    return <Navigate to="/kiosk/orders" replace />;
  }

  if (!bill && (isLoading || isRequesting)) {
    return (
      <div className="flex min-h-80 flex-col items-center justify-center gap-4 text-[#6F4E37]">
        <Loader2 size={36} className="animate-spin" />
        Preparing your bill...
      </div>
    );
  }

  if (!bill) {
    return (
      <div className="mx-auto max-w-lg rounded-3xl bg-[#FFFCF8] p-8 text-center">
        <AlertCircle
          size={40}
          className="mx-auto text-[#C68E58]"
        />

        <h1 className="mt-4 text-xl font-semibold">
          Bill unavailable
        </h1>

        <p className="mt-3 text-sm text-[#6F4E37]">
          {error || "Please refresh to retrieve your bill."}
        </p>

        <button
          onClick={() => fetchBill()}
          disabled={isLoading}
          className="mt-5 min-h-12 rounded-xl bg-[#6F4E37] px-6 text-white"
        >
          Refresh Bill
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6 pb-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/kiosk/orders"
          className="flex min-h-12 items-center gap-2 text-sm font-medium text-[#6F4E37]"
        >
          <ArrowLeft size={19} />
          My Table Orders
        </Link>

        <button
          onClick={() => fetchBill()}
          disabled={isLoading}
          className="flex min-h-12 items-center gap-2 rounded-xl border border-[#6F4E37]/20 bg-[#FFFCF8] px-4 text-sm text-[#6F4E37]"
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
          className="rounded-xl bg-amber-50 p-4 text-sm text-amber-900"
        >
          {error}
        </div>
      )}

      <section className="overflow-hidden rounded-3xl bg-[#FFFCF8] shadow-sm">
        <div className="bg-[#2D1B14] px-6 py-9 text-center text-white">
          <Coffee
            size={42}
            className="mx-auto text-[#C68E58]"
          />

          <h1 className="mt-3 text-3xl font-semibold">
            Brew & Bloom
          </h1>

          <p className="mt-2 text-sm text-white/60">
            Every sip, a little happiness.
          </p>
        </div>

        <div className="p-5 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-[#6F4E37]">
                <ReceiptText size={23} />

                <h2 className="text-2xl font-semibold text-[#2D1B14]">
                  Your Bill
                </h2>
              </div>

              <p className="mt-2 text-sm text-[#6F4E37]">
                Table {bill.tableNumber}
              </p>
            </div>

            <span className="inline-flex items-center gap-2 rounded-full bg-amber-100 px-4 py-2 text-xs font-semibold text-amber-800">
              <Clock3 size={15} />
              Awaiting Payment
            </span>
          </div>

          <div className="mt-5 space-y-1 rounded-xl bg-[#F5EFE6] p-4 text-xs text-[#6F4E37]">
            <p className="break-all">
              Bill: {bill.billNumber}
            </p>

            <p>
              {new Date(bill.createdAt).toLocaleString(
                "en-LK",
                {
                  timeZone: "Asia/Colombo",
                  dateStyle: "medium",
                  timeStyle: "short",
                }
              )}
            </p>
          </div>

          <div className="mt-7 space-y-6">
            {bill.orders.map((order) => (
              <div key={order.id}>
                <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-[#A67B5B]">
                  Order #{order.orderNumber.slice(-8)}
                </p>

                <div className="divide-y divide-[#6F4E37]/10">
                  {order.items.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-start justify-between gap-4 py-4"
                    >
                      <div className="min-w-0">
                        <h3 className="font-medium text-[#2D1B14]">
                          {item.productName}
                        </h3>

                        {item.sizeName && (
                          <p className="mt-1 text-xs text-[#6F4E37]">
                            {item.sizeName}
                          </p>
                        )}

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

                        <p className="mt-2 text-sm text-[#6F4E37]">
                          {item.quantity} × LKR{" "}
                          {money(item.unitPrice)}
                        </p>
                      </div>

                      <p className="shrink-0 text-sm font-semibold">
                        {money(item.totalPrice)}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 space-y-4 border-t border-dashed border-[#6F4E37]/30 pt-6">
            <div className="flex justify-between text-sm text-[#6F4E37]">
              <span>Subtotal</span>
              <span>LKR {money(bill.subtotal)}</span>
            </div>

            <div className="flex justify-between gap-3 text-sm text-[#6F4E37]">
              <span>
                Service charge ({Number(bill.serviceChargeRate ?? 0)}%)
              </span>
              <span>LKR {money(bill.serviceCharge)}</span>
            </div>

            <div className="flex justify-between gap-3 border-t border-[#6F4E37]/10 pt-4 font-semibold text-[#2D1B14]">
              <span>Total amount</span>
              <span>LKR {money(bill.totalAmount)}</span>
            </div>

            <div className="flex justify-between text-sm text-[#6F4E37]">
              <span>Paid amount</span>
              <span>LKR {money(bill.paidAmount)}</span>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-[#F5EFE6] p-5">
              <span className="font-medium text-[#6F4E37]">
                Amount Due
              </span>

              <span className="text-2xl font-semibold text-[#2D1B14]">
                LKR {money(bill.balanceDue)}
              </span>
            </div>
          </div>
        </div>
      </section>

      <section className="rounded-3xl bg-[#FFFCF8] p-6 text-center sm:p-8">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#C68E58]/15">
          <Clock3 size={30} className="text-[#6F4E37]" />
        </div>

        <h2 className="mt-4 text-xl font-semibold">
          Awaiting Payment
        </h2>

        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-[#6F4E37]">
          Our staff will assist you with your payment.
          Please remain on this screen.
        </p>

        <div className="mt-6 flex items-center justify-center gap-3 rounded-xl bg-[#9CAF88]/20 p-4 text-sm text-[#4B3023]">
          <Loader2 size={20} className="shrink-0 animate-spin" />

          <span>
            Automatically checking payment status...
          </span>
        </div>
      </section>

      <p className="text-center text-sm text-[#6F4E37]">
        Thank you for spending your time with us.
      </p>
    </div>
  );
}