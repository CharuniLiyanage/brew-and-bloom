
import { useEffect, useState } from "react";
import { QRCodeSVG } from "qrcode.react";

import {
  Smartphone,
  ReceiptText,
  Loader2,
  RefreshCw,
  AlertCircle,
} from "lucide-react";

import useDeviceStore from "../../store/deviceStore";
import useTableSessionStore from "../../store/tableSessionStore";
import digitalReceiptService from "../../services/digitalReceiptService";

const requests = new Map();

function clearReceiptCache() {
  requests.clear();
}

useDeviceStore.subscribe((current, previous) => {
  if (
    current.credential !== previous.credential ||
    current.device?.id !== previous.device?.id
  ) {
    clearReceiptCache();
  }
});

useTableSessionStore.subscribe((current, previous) => {
  if (
    current.session?.id !== previous.session?.id ||
    current.session?.open !== previous.session?.open
  ) {
    clearReceiptCache();
  }
});

function requestAccess(credential, sessionId, billNumber) {
  const key = `${sessionId}:${billNumber}`;

  if (requests.has(key)) {
    return requests.get(key);
  }

  const request = digitalReceiptService
    .issueReceiptAccess(credential, sessionId)
    .then((data) => {
      if (data.billNumber !== billNumber) {
        throw new Error("Receipt does not match this bill.");
      }

      return data;
    })
    .catch((error) => {
      if (requests.get(key) === request) {
        requests.delete(key);
      }

      throw error;
    });

  requests.set(key, request);

  return request;
}

export default function ReceiptQRCode({ completion }) {
  const credential = useDeviceStore(
    (state) => state.credential
  );

  const sessionId = useTableSessionStore(
    (state) => state.session?.id
  );

  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);

  const billNumber = completion?.billNumber;

  const valid =
    Boolean(credential) &&
    Boolean(sessionId) &&
    Boolean(billNumber) &&
    completion?.paymentSuccessful === true &&
    completion.sessionId === sessionId;

  useEffect(() => {
    if (!valid) return;

    let active = true;

    setLoading(true);
    setError("");
    setResult(null);

    requestAccess(credential, sessionId, billNumber)
      .then((data) => {
        if (!active) return;

        setResult({
          sessionId,
          billNumber,
          url: digitalReceiptService.buildReceiptUrl(data.token),
          expiresAt: data.expiresAt,
        });
      })
      .catch(() => {
        if (!active) return;

        setError(
          "Your digital receipt is temporarily unavailable."
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [valid, credential, sessionId, billNumber, attempt]);

  if (!valid) return null;

  const receipt =
    result?.sessionId === sessionId &&
    result?.billNumber === billNumber
      ? result
      : null;

  return (
    <section className="mt-8 overflow-hidden rounded-3xl bg-[#2D1B14] p-6 text-center text-[#F5EFE6] sm:p-8">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#C68E58]/15">
        <ReceiptText
          size={25}
          className="text-[#C68E58]"
        />
      </div>

      <h2 className="mt-4 text-xl font-semibold sm:text-2xl">
        Your Digital Receipt
      </h2>

      <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-[#D7C3B0]">
        A little less paper, a little more care.
        Scan the QR code to save your paid receipt.
      </p>

      {loading ? (
        <div className="flex min-h-56 flex-col items-center justify-center gap-3">
          <Loader2
            size={32}
            className="animate-spin text-[#C68E58]"
          />

          <p className="text-sm">
            Preparing your receipt...
          </p>
        </div>
      ) : error ? (
        <div className="mt-6 rounded-2xl bg-white/10 p-5">
          <AlertCircle
            size={26}
            className="mx-auto text-[#C68E58]"
          />

          <p className="mt-3 text-sm">{error}</p>

          <button
            type="button"
            onClick={() => setAttempt((value) => value + 1)}
            className="mx-auto mt-4 flex items-center gap-2 rounded-xl bg-[#C68E58] px-5 py-3 text-sm font-medium text-[#2D1B14]"
          >
            <RefreshCw size={16} />
            Try Again
          </button>

          <p className="mt-3 text-xs text-[#D7C3B0]">
            You can still continue with your feedback.
          </p>
        </div>
      ) : receipt ? (
        <>
          <div className="mx-auto mt-6 w-fit rounded-2xl bg-white p-3 shadow-xl">
            <QRCodeSVG
              value={receipt.url}
              size={216}
              level="M"
              marginSize={4}
              bgColor="#FFFFFF"
              fgColor="#2D1B14"
              title="Scan to view your paid receipt"
            />
          </div>

          <div className="mt-5 flex items-center justify-center gap-2 text-sm font-medium text-[#C68E58]">
            <Smartphone size={19} />
            Scan with your phone camera
          </div>

          <p className="mt-2 text-xs text-[#D7C3B0]">
            No app or account required.
          </p>

          <p className="mt-3 text-xs text-[#D7C3B0]/80">
            Your private receipt link is valid for 30 days.
          </p>
        </>
      ) : null}
    </section>
  );
}
