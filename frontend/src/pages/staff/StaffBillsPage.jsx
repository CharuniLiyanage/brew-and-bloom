import { useCallback, useEffect, useRef, useState } from "react";

import {
  ReceiptText,
  Banknote,
  CreditCard,
  RefreshCw,
  Loader2,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

import useAuthStore from "../../store/authStore";
import staffBillService from "../../services/staffBillService";

function money(value) {
  return Number(value ?? 0).toLocaleString("en-LK", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function toCents(value) {
  const text = String(value).trim();

  if (!/^\d+(\.\d{1,2})?$/.test(text)) {
    return null;
  }

  const [whole, decimal = ""] = text.split(".");

  const cents =
    Number(whole) * 100 +
    Number(decimal.padEnd(2, "0"));

  return Number.isSafeInteger(cents) ? cents : null;
}

function storageKey(billId) {
  return `brew-bloom-pending-payment:${billId}`;
}

function readPending(billId) {
  const raw = sessionStorage.getItem(storageKey(billId));

  return raw ? JSON.parse(raw) : null;
}

function PaymentPanel({ bill, onPaid, onClose }) {
  const [method, setMethod] = useState("CASH");
  const [received, setReceived] = useState("");
  const [reference, setReference] = useState("");
  const [pending, setPending] = useState(null);
  const [busy, setBusy] = useState(false);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");

  const lock = useRef(false);
  const mounted = useRef(false);

  const token = useAuthStore((state) => state.accessToken);

  const amountCents = toCents(bill.balanceDue);
  const receivedCents = toCents(received);

  const cashValid =
    amountCents !== null &&
    receivedCents !== null &&
    receivedCents >= amountCents;

  const cardValid =
    amountCents !== null &&
    amountCents > 0 &&
    reference.trim().length > 0 &&
    reference.trim().length <= 100;

  const change =
    cashValid
      ? (receivedCents - amountCents) / 100
      : 0;

  useEffect(() => {
    mounted.current = true;

    try {
      const saved = readPending(bill.id);

      if (saved) {
        setPending(saved);
        setMethod(saved.paymentMethod);
        setReceived(
          saved.receivedAmount == null
            ? ""
            : String(saved.receivedAmount)
        );
        setReference(saved.transactionReference || "");
      }

      setReady(true);
    } catch {
      setError(
        "Payment recovery storage is unavailable. Do not submit another payment until staff verifies the bill."
      );
    }

    return () => {
      mounted.current = false;
    };
  }, [bill.id]);

  async function handlePayment() {
    if (lock.current || !ready) return;

    if (
      !pending &&
      !(method === "CASH" ? cashValid : cardValid)
    ) {
      return;
    }

    lock.current = true;
    setBusy(true);
    setError("");

    const sameAuth = () =>
      mounted.current &&
      useAuthStore.getState().accessToken === token;

    let payload = pending;

    try {
      payload = payload || readPending(bill.id);

      if (!payload) {
        const confirmed = window.confirm(
          "Confirm only if the cash has been received or the physical card terminal payment has succeeded. Continue?"
        );

        if (!confirmed) return;

        payload = {
          requestId: crypto.randomUUID(),
          paymentMethod: method,
          expectedAmount: amountCents / 100,
          receivedAmount:
            method === "CASH"
              ? receivedCents / 100
              : null,
          transactionReference:
            method === "CARD"
              ? reference.trim()
              : null,
        };

        sessionStorage.setItem(
          storageKey(bill.id),
          JSON.stringify(payload)
        );
      }

      setPending(payload);

      const result =
        await staffBillService.confirmPayment(
          bill.id,
          payload
        );

      if (
        result?.bill?.id !== bill.id ||
        result.bill.status !== "PAID" ||
        result.payment?.status !== "CONFIRMED" ||
        result.payment?.requestId !== payload.requestId ||
        result.sessionClosed !== true
      ) {
        throw new Error("Payment response could not be verified.");
      }

      sessionStorage.removeItem(storageKey(bill.id));

      if (sameAuth()) {
        setPending(null);
        onPaid(result);
      }
    } catch (err) {
      if (!sameAuth()) return;

      setError(
        err.response?.data?.message ||
        err.message ||
        "Payment could not be verified. Retry the same request."
      );
    } finally {
      lock.current = false;

      if (sameAuth()) {
        setBusy(false);
      }
    }
  }

  const locked = busy || Boolean(pending) || !ready;

  return (
    <div className="mt-6 space-y-5 border-t border-[#6F4E37]/15 pt-6">
      <h3 className="text-lg font-semibold">
        Confirm Payment
      </h3>

      {pending && (
        <div className="rounded-xl bg-amber-50 p-4 text-sm text-amber-900">
          A payment request is awaiting verification.
          Retry the same request. Do not collect the
          customer's payment again.
        </div>
      )}

      <div className="grid grid-cols-2 gap-3">
        {[
          { value: "CASH", label: "Cash", Icon: Banknote },
          { value: "CARD", label: "Card", Icon: CreditCard },
        ].map(({ value, label, Icon }) => (
          <button
            key={value}
            type="button"
            disabled={locked}
            onClick={() => setMethod(value)}
            className={`flex items-center justify-center gap-3 rounded-xl border p-4 font-medium ${
              method === value
                ? "border-[#6F4E37] bg-[#F5EFE6]"
                : "border-[#6F4E37]/15"
            }`}
          >
            <Icon size={23} />
            {label}
          </button>
        ))}
      </div>

      {method === "CASH" ? (
        <>
          <label className="block text-sm font-medium">
            Cash received (LKR)

            <input
              type="text"
              inputMode="decimal"
              value={received}
              disabled={locked}
              onChange={(event) =>
                setReceived(event.target.value)
              }
              placeholder="Enter received amount"
              className="mt-2 min-h-12 w-full rounded-xl border border-[#6F4E37]/20 bg-white px-4"
            />
          </label>

          <div className="flex items-center justify-between rounded-xl bg-[#9CAF88]/20 p-4">
            <span className="text-sm font-medium">
              Change to return
            </span>

            <span className="text-xl font-semibold">
              LKR {money(change)}
            </span>
          </div>

          {received !== "" && !cashValid && (
            <p className="text-sm text-red-700">
              Enter a valid amount covering the bill total.
            </p>
          )}
        </>
      ) : (
        <>
          <label className="block text-sm font-medium">
            Terminal transaction reference

            <input
              type="text"
              maxLength={100}
              value={reference}
              disabled={locked}
              onChange={(event) =>
                setReference(event.target.value)
              }
              placeholder="Transaction reference"
              className="mt-2 min-h-12 w-full rounded-xl border border-[#6F4E37]/20 bg-white px-4"
            />
          </label>

          <p className="text-xs leading-relaxed text-[#6F4E37]">
            Confirm only after the external card terminal
            reports a successful payment. Do not enter
            card numbers or security codes.
          </p>
        </>
      )}

      {error && (
        <p
          role="alert"
          className="rounded-xl bg-red-50 p-4 text-sm text-red-700"
        >
          {error}
        </p>
      )}

      <button
        type="button"
        disabled={
          busy ||
          !ready ||
          (!pending &&
            !(method === "CASH" ? cashValid : cardValid))
        }
        onClick={handlePayment}
        className="flex min-h-14 w-full items-center justify-center gap-2 rounded-xl bg-[#6F4E37] font-semibold text-white disabled:opacity-40"
      >
        {busy && (
          <Loader2 size={20} className="animate-spin" />
        )}

        {busy
          ? "Verifying Payment..."
          : pending
            ? "Retry Payment Verification"
            : "Confirm Payment"}
      </button>

      <button
        type="button"
        disabled={busy || Boolean(pending) || !ready}
        onClick={onClose}
        className="min-h-12 w-full rounded-xl border border-[#6F4E37]/20 text-sm font-medium text-[#6F4E37] disabled:opacity-40"
      >
        Close Payment Panel
      </button>
    </div>
  );
}

export default function StaffBillsPage() {
  const user = useAuthStore((state) => state.user);
  const token = useAuthStore((state) => state.accessToken);

  const [bills, setBills] = useState([]);
  const [filter, setFilter] = useState("UNPAID");
  const [selectedId, setSelectedId] = useState(null);
  const [receipt, setReceipt] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const mounted = useRef(false);
  const fetching = useRef(false);
  const version = useRef(0);

  const canPay = ["ADMIN", "CASHIER"].includes(user?.role);

  const loadBills = useCallback(async () => {
    if (fetching.current) return;

    fetching.current = true;
    const currentVersion = ++version.current;

    const sameAuth = () =>
      mounted.current &&
      useAuthStore.getState().accessToken === token &&
      version.current === currentVersion;

    try {
      const result = await staffBillService.getBills();

      if (!Array.isArray(result)) {
        throw new Error("Invalid bill response.");
      }

      if (sameAuth()) {
        setBills(result);
        setError("");
      }
    } catch (err) {
      if (sameAuth()) {
        setError(
          err.response?.data?.message ||
          err.message ||
          "Unable to load bills."
        );
      }
    } finally {
      fetching.current = false;

      if (mounted.current) {
        setLoading(false);
      }
    }
  }, [token]);

  useEffect(() => {
    mounted.current = true;
    loadBills();

    const timer = window.setInterval(() => {
      if (
        document.visibilityState === "visible" &&
        !selectedId
      ) {
        loadBills();
      }
    }, 10000);

    return () => {
      mounted.current = false;
      version.current++;
      window.clearInterval(timer);
    };
  }, [loadBills, selectedId]);

  function handlePaid(result) {
    version.current++;

    setBills((previous) =>
      previous.map((bill) =>
        bill.id === result.bill.id ? result.bill : bill
      )
    );

    setSelectedId(null);
    setReceipt(result.payment);
  }

  const visibleBills = bills.filter(
    (bill) => filter === "ALL" || bill.status === filter
  );

  const unpaidTotal = bills
    .filter((bill) => bill.status === "UNPAID")
    .reduce(
      (sum, bill) => sum + Number(bill.balanceDue),
      0
    );

  return (
    <div className="space-y-6 text-[#2D1B14]">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-[#A67B5B]">
            Daily Operations
          </p>

          <h1 className="mt-2 text-2xl font-semibold sm:text-3xl">
            Billing & Payments
          </h1>

          <p className="mt-2 text-sm text-[#6F4E37]">
            Manage table bills and verify payments.
          </p>
        </div>

        <button
          type="button"
          onClick={loadBills}
          disabled={Boolean(selectedId)}
          className="flex min-h-12 items-center gap-2 rounded-xl bg-[#FFFCF8] px-5 text-sm font-medium"
        >
          <RefreshCw size={18} />
          Refresh Bills
        </button>
      </header>

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-2xl bg-[#FFFCF8] p-5">
          <p className="text-sm text-[#6F4E37]">
            Unpaid Bills
          </p>

          <p className="mt-2 text-3xl font-semibold">
            {
              bills.filter(
                (bill) => bill.status === "UNPAID"
              ).length
            }
          </p>
        </div>

        <div className="rounded-2xl bg-[#FFFCF8] p-5">
          <p className="text-sm text-[#6F4E37]">
            Paid Bills
          </p>

          <p className="mt-2 text-3xl font-semibold">
            {
              bills.filter(
                (bill) => bill.status === "PAID"
              ).length
            }
          </p>
        </div>

        <div className="rounded-2xl bg-[#2D1B14] p-5 text-white">
          <p className="text-sm text-white/60">
            Outstanding Amount
          </p>

          <p className="mt-2 text-2xl font-semibold">
            LKR {money(unpaidTotal)}
          </p>
        </div>
      </div>

      {receipt && (
        <div className="rounded-2xl bg-green-50 p-5 text-green-900">
          <div className="flex items-center gap-3">
            <CheckCircle2 size={28} />

            <h2 className="font-semibold">
              Payment Confirmed Successfully
            </h2>
          </div>

          <p className="mt-3 text-sm">
            Amount: LKR {money(receipt.amount)}
          </p>

          <p className="mt-1 text-sm">
            Method: {receipt.paymentMethod}
          </p>

          {receipt.paymentMethod === "CASH" && (
            <p className="mt-1 text-sm">
              Change: LKR {money(receipt.changeAmount)}
            </p>
          )}

          <p className="mt-2 text-sm">
            The table session has been closed.
          </p>

          <button
            type="button"
            onClick={() => setReceipt(null)}
            className="mt-4 rounded-lg bg-green-800 px-5 py-2 text-sm text-white"
          >
            Dismiss
          </button>
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        {["UNPAID", "PAID", "CANCELLED", "ALL"].map(
          (status) => (
            <button
              key={status}
              type="button"
              disabled={Boolean(selectedId)}
              onClick={() => setFilter(status)}
              className={`rounded-xl px-5 py-3 text-xs font-medium disabled:opacity-50 ${
                filter === status
                  ? "bg-[#6F4E37] text-white"
                  : "bg-[#FFFCF8] text-[#6F4E37]"
              }`}
            >
              {status}
            </button>
          )
        )}
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-center gap-3 rounded-xl bg-red-50 p-4 text-sm text-red-700"
        >
          <AlertCircle size={20} />
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex min-h-64 items-center justify-center">
          <Loader2 size={35} className="animate-spin" />
        </div>
      ) : visibleBills.length === 0 ? (
        <div className="rounded-3xl bg-[#FFFCF8] p-12 text-center">
          <ReceiptText
            size={45}
            className="mx-auto text-[#A67B5B]"
          />

          <h2 className="mt-4 font-semibold">
            No bills found
          </h2>
        </div>
      ) : (
        <div className="grid items-start gap-5 xl:grid-cols-2">
          {visibleBills.map((bill) => (
            <article
              key={bill.id}
              className="rounded-3xl border border-[#6F4E37]/10 bg-[#FFFCF8] p-6 shadow-sm"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-xl font-semibold">
                    Table {bill.tableNumber}
                  </h2>

                  <p className="mt-1 text-xs text-[#A67B5B]">
                    Bill #{bill.billNumber.slice(-8)}
                  </p>
                </div>

                <span
                  className={`rounded-full px-3 py-2 text-xs font-semibold ${
                    bill.status === "PAID"
                      ? "bg-green-100 text-green-800"
                      : bill.status === "UNPAID"
                        ? "bg-amber-100 text-amber-800"
                        : "bg-red-100 text-red-800"
                  }`}
                >
                  {bill.status}
                </span>
              </div>

              <div className="my-5 space-y-4 border-y border-[#6F4E37]/10 py-5">
                {bill.orders.map((order) => (
                  <div key={order.id}>
                    <p className="mb-2 text-xs font-medium text-[#A67B5B]">
                      Order #{order.orderNumber.slice(-8)}
                    </p>

                    {order.items.map((item) => (
                      <div
                        key={item.id}
                        className="flex justify-between gap-3 py-2 text-sm"
                      >
                        <span>
                          {item.productName} × {item.quantity}
                        </span>

                        <span className="shrink-0 font-medium">
                          {money(item.totalPrice)}
                        </span>
                      </div>
                    ))}
                  </div>
                ))}
              </div>

              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span>LKR {money(bill.subtotal)}</span>
                </div>

                <div className="flex justify-between">
                  <span>
                    Service Charge ({Number(bill.serviceChargeRate ?? 0)}%)
                  </span>
                  <span>
                    LKR {money(bill.serviceCharge)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Final Total</span>
                  <span>LKR {money(bill.totalAmount)}</span>
                </div>

                <div className="flex justify-between">
                  <span>Paid</span>
                  <span>LKR {money(bill.paidAmount)}</span>
                </div>

                <div className="flex flex-wrap justify-between gap-2 rounded-xl bg-[#F5EFE6] p-4 font-semibold">
                  <span>Balance Due</span>
                  <span>LKR {money(bill.balanceDue)}</span>
                </div>
              </div>

              {canPay &&
                bill.status === "UNPAID" &&
                selectedId !== bill.id && (
                  <button
                    type="button"
                    disabled={Boolean(selectedId)}
                    onClick={() => setSelectedId(bill.id)}
                    className="mt-5 min-h-12 w-full rounded-xl bg-[#6F4E37] font-medium text-white disabled:opacity-40"
                  >
                    Process Payment
                  </button>
                )}

              {canPay && selectedId === bill.id && (
                <PaymentPanel
                  key={bill.id}
                  bill={bill}
                  onPaid={handlePaid}
                  onClose={() => setSelectedId(null)}
                />
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}