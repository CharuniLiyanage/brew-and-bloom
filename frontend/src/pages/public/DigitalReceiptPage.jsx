
import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";

import {
  Coffee,
  Download,
  Printer,
  Heart,
  ShieldCheck,
  Loader2,
  AlertCircle,
  RefreshCw,
} from "lucide-react";

import digitalReceiptService from "../../services/digitalReceiptService";

function money(value) {
  return Number(value ?? 0).toLocaleString("en-LK", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function formatDate(value) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return new Intl.DateTimeFormat("en-GB", {
    dateStyle: "long",
    timeStyle: "short",
    timeZone: "Asia/Colombo",
  }).format(date);
}

function DetailRow({ label, value, strong = false }) {
  return (
    <div
      className={`flex items-start justify-between gap-4 text-sm ${
        strong
          ? "font-semibold text-[#2D1B14]"
          : "text-[#6F4E37]"
      }`}
    >
      <span>{label}</span>

      <span className="break-all text-right">
        {value}
      </span>
    </div>
  );
}

function ReceiptLogo() {
  return (
    <div className="flex items-center justify-center gap-3">
      <div
        className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full"
        style={{
          backgroundColor: "#2D1B14",
          color: "#C68E58",
        }}
      >
        <Coffee size={27} strokeWidth={1.6} />
      </div>

      <div className="text-left">
        <h1 className="text-2xl font-bold tracking-tight text-[#2D1B14]">
          Brew & Bloom
        </h1>

        <p className="mt-1 text-[9px] font-medium uppercase tracking-[0.18em] text-[#6F4E37]">
          Coffee & Moments
        </p>
      </div>
    </div>
  );
}

export default function DigitalReceiptPage() {
  const location = useLocation();

  const token = new URLSearchParams(
    location.hash.slice(1)
  ).get("token");

  const [receipt, setReceipt] = useState(null);
  const [loadedToken, setLoadedToken] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [downloadError, setDownloadError] = useState("");
  const [downloading, setDownloading] = useState(false);
  const [attempt, setAttempt] = useState(0);

  const receiptRef = useRef(null);
  const downloadLock = useRef(false);

  useEffect(() => {
    const previousTitle = document.title;

    document.title = "Digital Receipt | Brew & Bloom";

    const meta = document.createElement("meta");

    meta.name = "referrer";
    meta.content = "no-referrer";

    document.head.appendChild(meta);

    return () => {
      document.title = previousTitle;
      meta.remove();
    };
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    let active = true;

    setReceipt(null);
    setLoadedToken(null);
    setError("");
    setDownloadError("");
    setLoading(true);

    async function load() {
      try {
        const data = await digitalReceiptService.getReceipt(
          token,
          controller.signal
        );

        if (!active) return;

        setReceipt(data);
        setLoadedToken(token);
      } catch (err) {
        if (!active) return;

        setError(
          err.response?.status === 404
            ? "This receipt link is invalid or has expired."
            : "Unable to open this receipt. Please check your connection and receipt link."
        );
      } finally {
        if (active) setLoading(false);
      }
    }

    load();

    return () => {
      active = false;
      controller.abort();
    };
  }, [token, attempt]);

  const currentReceipt =
    loadedToken === token ? receipt : null;

  async function downloadPDF() {
    if (
      !receiptRef.current ||
      !currentReceipt ||
      downloadLock.current
    ) {
      return;
    }

    downloadLock.current = true;
    setDownloading(true);
    setDownloadError("");

    try {
      const { jsPDF } = await import("jspdf");
      const { toCanvas } = await import("html-to-image");

      await document.fonts.ready;

      const canvas = await toCanvas(
        receiptRef.current,
        {
          pixelRatio: 2,
          backgroundColor: "#FFFCF8",
          style: {
            boxShadow: "none",
            margin: "0",
          },
        }
      );

      if (!canvas.width || !canvas.height) {
        throw new Error("Receipt capture failed.");
      }

      const image = canvas.toDataURL("image/png");

      const pdfWidth = 100;
      const margin = 4;
      const imageWidth = pdfWidth - margin * 2;

      const imageHeight =
        (canvas.height / canvas.width) * imageWidth;

      const pdfHeight = imageHeight + margin * 2;

      const pdf = new jsPDF({
        orientation:
          pdfHeight >= pdfWidth
            ? "portrait"
            : "landscape",
        unit: "mm",
        format: [pdfWidth, pdfHeight],
        compress: true,
      });

      pdf.addImage(
        image,
        "PNG",
        margin,
        margin,
        imageWidth,
        imageHeight
      );

      const filename = String(
        currentReceipt.billNumber
      ).replace(/[^A-Za-z0-9_-]/g, "-");

      pdf.save(`Brew-and-Bloom-${filename}.pdf`);

    } catch (error) {
      console.error(
        "Receipt PDF generation failed:",
        error
      );

      setDownloadError(
        "PDF download failed. Please try again."
      );
    } finally {
      downloadLock.current = false;
      setDownloading(false);
    }
  }

  if (loading || (!currentReceipt && !error)) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-[#F5EFE6] text-[#6F4E37]">
        <Coffee size={42} />

        <Loader2
          size={28}
          className="animate-spin"
        />

        <p className="text-sm">
          Loading your digital receipt...
        </p>
      </div>
    );
  }

  if (error || !currentReceipt) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F5EFE6] px-5">
        <div className="w-full max-w-md rounded-3xl bg-[#FFFCF8] p-8 text-center shadow-sm">
          <ReceiptLogo />

          <AlertCircle
            size={42}
            className="mx-auto mt-8 text-[#A67B5B]"
          />

          <h2 className="mt-4 text-xl font-semibold text-[#2D1B14]">
            Receipt Unavailable
          </h2>

          <p className="mt-3 text-sm leading-relaxed text-[#6F4E37]">
            {error}
          </p>

          <button
            type="button"
            onClick={() => setAttempt((value) => value + 1)}
            className="mx-auto mt-6 flex items-center gap-2 rounded-xl bg-[#6F4E37] px-6 py-3 text-sm text-white"
          >
            <RefreshCw size={17} />
            Try Again
          </button>
        </div>
      </div>
    );
  }

  const data = currentReceipt;

  return (
    <div className="digital-receipt-page min-h-screen bg-[#F5EFE6] px-4 py-8 sm:py-12">
      <style>{`
        @media print {
          @page {
            margin: 12mm;
          }

          body {
            background: white !important;
          }

          .digital-receipt-page {
            background: white !important;
            padding: 0 !important;
          }

          .receipt-actions {
            display: none !important;
          }

          .receipt-paper {
            box-shadow: none !important;
            border: none !important;
            padding: 0 !important;
            max-width: none !important;
          }

          .receipt-item {
            break-inside: avoid;
          }

          * {
            print-color-adjust: exact;
            -webkit-print-color-adjust: exact;
          }
        }
      `}</style>

      <main className="mx-auto max-w-xl">
        <article
          ref={receiptRef}
          className="receipt-paper rounded-3xl border border-[#6F4E37]/10 bg-[#FFFCF8] p-6 shadow-lg sm:p-9"
        >
          <header className="text-center">
            <ReceiptLogo />

            <p className="mt-4 text-xs text-[#A67B5B]">
              Every sip, a little happiness.
            </p>

            <div className="my-6 border-t border-dashed border-[#6F4E37]/25" />

            <p className="text-xs font-medium uppercase tracking-[0.22em] text-[#6F4E37]">
              Digital Receipt
            </p>

            <div className="mx-auto my-7 w-fit -rotate-6 rounded-md border-[3px] border-[#527A46] p-1 text-[#527A46]">
              <div className="rounded-sm border border-[#527A46] px-8 py-2">
                <p className="text-4xl font-bold tracking-[0.2em]">
                  PAID
                </p>

                <p className="mt-1 text-[9px] font-semibold tracking-widest">
                  PAYMENT VERIFIED
                </p>
              </div>
            </div>
          </header>

          <section className="space-y-3">
            <DetailRow
              label="Bill Number"
              value={data.billNumber}
            />

            <DetailRow
              label="Table"
              value={data.tableNumber}
            />

            <DetailRow
              label="Paid At"
              value={formatDate(data.paidAt)}
            />

            <DetailRow
              label="Payment Method"
              value={
                data.paymentMethod === "CARD"
                  ? "Card"
                  : "Cash"
              }
            />
          </section>

          <div className="my-6 border-t border-dashed border-[#6F4E37]/25" />

          <section>
            <div className="mb-4 flex justify-between text-xs font-semibold uppercase tracking-wider text-[#A67B5B]">
              <span>Order Details</span>
              <span>Amount (LKR)</span>
            </div>

            <div className="divide-y divide-[#6F4E37]/10">
              {data.items.map((item, index) => (
                <div
                  key={index}
                  className="receipt-item flex items-start justify-between gap-4 py-4"
                >
                  <div className="min-w-0 flex-1">
                    <h3 className="break-words text-sm font-semibold text-[#2D1B14]">
                      {item.productName}
                    </h3>

                    <p className="mt-1 text-xs text-[#A67B5B]">
                      {item.sizeName && `${item.sizeName} · `}
                      Qty {item.quantity}
                    </p>

                    <p className="mt-1 text-xs text-[#6F4E37]">
                      LKR {money(item.unitPrice)} each
                    </p>

                    {item.customizations?.length > 0 && (
                      <div className="mt-2 space-y-1">
                        {item.customizations.map(
                          (option, optionIndex) => (
                            <p
                              key={optionIndex}
                              className="break-words text-[11px] text-[#A67B5B]"
                            >
                              {option.groupName}:{" "}
                              {option.optionName}
                            </p>
                          )
                        )}
                      </div>
                    )}
                  </div>

                  <span className="shrink-0 text-sm font-medium text-[#2D1B14]">
                    {money(item.totalPrice)}
                  </span>
                </div>
              ))}
            </div>
          </section>

          <div className="my-5 border-t border-dashed border-[#6F4E37]/25" />

          <section className="space-y-4">
            <DetailRow
              label="Subtotal"
              value={`LKR ${money(data.subtotal)}`}
            />

            <DetailRow
              label={`Service Charge (${Number(data.serviceChargeRate)}%)`}
              value={`LKR ${money(data.serviceCharge)}`}
            />

            <div className="rounded-2xl bg-[#F5EFE6] p-5">
              <p className="text-xs font-medium uppercase tracking-wider text-[#6F4E37]">
                Total Paid
              </p>

              <p className="mt-2 break-words text-3xl font-semibold text-[#2D1B14]">
                LKR {money(data.paidAmount)}
              </p>
            </div>

            {data.paymentMethod === "CASH" && (
              <>
                <DetailRow
                  label="Cash Received"
                  value={`LKR ${money(data.receivedAmount)}`}
                />

                <DetailRow
                  label="Change Returned"
                  value={`LKR ${money(data.changeAmount)}`}
                />
              </>
            )}
          </section>

          <div className="my-7 border-t border-dashed border-[#6F4E37]/25" />

          <footer className="text-center">
            <Heart
              size={25}
              className="mx-auto fill-[#C68E58] text-[#C68E58]"
            />

            <h2 className="mt-3 font-semibold text-[#2D1B14]">
              Thank you for visiting!
            </h2>

            <p className="mt-2 text-xs leading-relaxed text-[#6F4E37]">
              We look forward to seeing you again.
              <br />
              Until next time, keep blooming.
            </p>

            <div className="mt-6 flex items-center justify-center gap-2 text-xs text-[#527A46]">
              <ShieldCheck size={16} />
              Payment verified by Brew & Bloom
            </div>
          </footer>
        </article>

        <div className="receipt-actions mt-6 space-y-3">
          <button
            type="button"
            disabled={downloading}
            onClick={downloadPDF}
            className="flex min-h-14 w-full items-center justify-center gap-3 rounded-2xl bg-[#2D1B14] px-5 py-4 text-sm font-medium text-white disabled:opacity-60"
          >
            {downloading ? (
              <Loader2
                size={20}
                className="animate-spin"
              />
            ) : (
              <Download size={20} />
            )}

            {downloading
              ? "Preparing PDF..."
              : "Download PDF Receipt"}
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="flex min-h-14 w-full items-center justify-center gap-3 rounded-2xl border border-[#6F4E37]/25 bg-[#FFFCF8] px-5 py-4 text-sm font-medium text-[#6F4E37]"
          >
            <Printer size={20} />
            Print Receipt
          </button>

          {downloadError && (
            <p
              role="alert"
              className="rounded-xl bg-red-50 p-3 text-sm text-red-700"
            >
              {downloadError}
            </p>
          )}

          <p className="px-3 pt-2 text-center text-xs leading-relaxed text-[#A67B5B]">
            This is your private receipt link.
            Download a copy before the link expires.
          </p>
        </div>
      </main>
    </div>
  );
}
