import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

import {
  Navigate,
  useNavigate,
} from "react-router-dom";

import {
  Coffee,
  CheckCircle2,
  Heart,
  Banknote,
  CreditCard,
  Loader2,
  ArrowRight,
  Timer,
} from "lucide-react";

import useKioskCompletionStore from "../../store/kioskCompletionStore";
import useTableSessionStore from "../../store/tableSessionStore";

import CustomerRatingForm from "../../components/kiosk/CustomerRatingForm";
import ReceiptQRCode from "../../components/kiosk/ReceiptQRCode";

const INACTIVITY_SECONDS = 60;
const THANK_YOU_SECONDS = 5;

function money(value) {
  return Number(value ?? 0).toLocaleString(
    "en-LK",
    {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }
  );
}

export default function KioskPaymentSuccessPage() {
  const navigate = useNavigate();

  const session = useTableSessionStore(
    (state) => state.session
  );

  const {
    completion,
    isSubmitting,
    reviewSubmitted,
    pendingReview,
    reviewError,
    submitReview,
    finishExperience,
  } = useKioskCompletionStore();

  const [showThankYou, setShowThankYou] =
    useState(false);

  const [finishing, setFinishing] =
    useState(false);

  const [remaining, setRemaining] =
    useState(INACTIVITY_SECONDS);

  const deadlineRef = useRef(
    Date.now() + INACTIVITY_SECONDS * 1000
  );

  const finishingRef = useRef(false);
  const mountedRef = useRef(true);

  const validCompletion = Boolean(
    completion?.paymentSuccessful === true &&
    completion.sessionId === session?.id
  );

  const thankYou =
    showThankYou || reviewSubmitted;

  useEffect(() => {
    mountedRef.current = true;

    return () => {
      mountedRef.current = false;
    };
  }, []);

  const resetInactivity = useCallback(() => {
    deadlineRef.current =
      Date.now() + INACTIVITY_SECONDS * 1000;

    setRemaining(INACTIVITY_SECONDS);
  }, []);

  const finish = useCallback(async () => {
    if (finishingRef.current) {
      return;
    }

    finishingRef.current = true;
    setFinishing(true);

    const result = await finishExperience();

    if (!mountedRef.current) {
      return;
    }

    if (result.success) {
      navigate("/kiosk", {
        replace: true,
      });
    } else {
      finishingRef.current = false;
      setFinishing(false);
    }
  }, [finishExperience, navigate]);

  // Reset the timer when the customer interacts.
  useEffect(() => {
    if (
      !validCompletion ||
      thankYou ||
      isSubmitting ||
      finishing
    ) {
      return;
    }

    resetInactivity();

    const events = [
      "pointerdown",
      "keydown",
      "input",
      "scroll",
    ];

    events.forEach((event) => {
      window.addEventListener(
        event,
        resetInactivity,
        { passive: true }
      );
    });

    const interval = window.setInterval(() => {
      const seconds = Math.max(
        0,
        Math.ceil(
          (deadlineRef.current - Date.now()) / 1000
        )
      );

      setRemaining(seconds);

      if (seconds === 0) {
        setShowThankYou(true);
      }
    }, 250);

    return () => {
      window.clearInterval(interval);

      events.forEach((event) => {
        window.removeEventListener(
          event,
          resetInactivity
        );
      });
    };
  }, [
    validCompletion,
    thankYou,
    isSubmitting,
    finishing,
    resetInactivity,
  ]);

  // Automatically return to Welcome after Thank You.
  useEffect(() => {
    if (
      !validCompletion ||
      !thankYou ||
      finishing
    ) {
      return;
    }

    const timeout = window.setTimeout(
      finish,
      THANK_YOU_SECONDS * 1000
    );

    return () => {
      window.clearTimeout(timeout);
    };
  }, [
    validCompletion,
    thankYou,
    finishing,
    finish,
  ]);

  async function handleSubmit(payload) {
    const result = await submitReview(payload);

    if (
      result.success &&
      mountedRef.current
    ) {
      setShowThankYou(true);
    }
  }

  function handleSkip() {
    if (!isSubmitting) {
      setShowThankYou(true);
    }
  }

  if (finishing) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-[#F5EFE6] text-[#6F4E37]">
        <Loader2
          size={40}
          className="animate-spin"
        />

        <p>Preparing your table...</p>
      </div>
    );
  }

  if (!validCompletion) {
    return (
      <Navigate
        to={
          session?.status === "BILL_REQUESTED"
            ? "/kiosk/bill"
            : "/kiosk"
        }
        replace
      />
    );
  }

  if (thankYou) {
    return (
      <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#2D1B14] px-6 py-12 text-center text-[#F5EFE6]">
        <div className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-[#C68E58]/10 blur-3xl" />

        <div className="relative mx-auto max-w-2xl">
          <div className="mx-auto flex h-28 w-28 items-center justify-center rounded-full border border-[#C68E58]/30 bg-[#C68E58]/10">
            <Heart
              size={52}
              className="fill-[#C68E58] text-[#C68E58]"
            />
          </div>

          <p className="mt-8 text-xs uppercase tracking-[0.3em] text-[#C68E58]">
            Brew & Bloom
          </p>

          <h1 className="mt-4 text-5xl font-semibold sm:text-6xl">
            Thank You!
          </h1>

          <p className="mt-5 text-lg text-[#D7C3B0]">
            {reviewSubmitted
              ? "Thank you for sharing your feedback."
              : "Thank you for spending your time with us."}
          </p>

          <p className="mt-3 text-sm leading-relaxed text-[#D7C3B0]/80">
            We hope to see you again soon.
            Until then, keep blooming.
          </p>

          <button
            onClick={finish}
            className="mx-auto mt-9 flex min-h-14 items-center justify-center gap-3 rounded-2xl bg-[#C68E58] px-8 py-4 font-medium text-[#2D1B14] hover:bg-[#D5A674]"
          >
            Finish

            <ArrowRight size={20} />
          </button>

          <p className="mt-5 text-xs text-[#D7C3B0]/60">
            Returning to the welcome screen automatically...
          </p>
        </div>
      </div>
    );
  }

  const PaymentIcon =
    completion.paymentMethod === "CARD"
      ? CreditCard
      : Banknote;

  return (
    <div className="min-h-screen bg-[#F5EFE6]">
      <header className="bg-[#2D1B14] px-6 py-8 text-center text-[#F5EFE6]">
        <Coffee
          size={38}
          className="mx-auto text-[#C68E58]"
        />

        <h1 className="mt-3 text-2xl font-semibold">
          Brew & Bloom
        </h1>

        <p className="mt-1 text-xs text-[#D7C3B0]">
          Every sip, a little happiness.
        </p>
      </header>

      <main className="mx-auto max-w-4xl px-4 py-6 sm:px-8 sm:py-10">
        <section className="rounded-3xl bg-[#FFFCF8] p-6 shadow-sm sm:p-10">
          <div className="text-center">
            <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-[#9CAF88]/20">
              <CheckCircle2
                size={52}
                className="text-[#658052]"
              />
            </div>

            <h2 className="mt-5 text-3xl font-semibold text-[#2D1B14] sm:text-4xl">
              Payment Successful!
            </h2>

            <p className="mt-3 text-sm text-[#6F4E37]">
              Your payment has been confirmed.
            </p>

            <p className="mt-5 text-3xl font-semibold text-[#6F4E37] sm:text-4xl">
              LKR {money(completion.paidAmount)}
            </p>

            <div className="mt-3 inline-flex items-center gap-2 rounded-full bg-[#9CAF88]/20 px-4 py-2 text-sm font-medium text-[#526C45]">
              <PaymentIcon size={17} />

              Paid by{" "}
              {completion.paymentMethod === "CARD"
                ? "Card"
                : "Cash"}
            </div>
          </div>

          <div className="mx-auto mt-7 max-w-lg space-y-3 rounded-2xl bg-[#F5EFE6] p-5 text-sm text-[#6F4E37]">
            <div className="flex justify-between gap-3">
              <span>Subtotal</span>

              <span>
                LKR {money(completion.subtotal)}
              </span>
            </div>

            <div className="flex justify-between gap-3">
              <span>Service charge</span>

              <span>
                LKR {money(completion.serviceCharge)}
              </span>
            </div>

            <div className="flex justify-between gap-3 border-t border-[#6F4E37]/15 pt-3 font-semibold text-[#2D1B14]">
              <span>Total paid</span>

              <span>
                LKR {money(completion.totalAmount)}
              </span>
            </div>

            <p className="break-all pt-2 text-center text-xs text-[#A67B5B]">
              {completion.billNumber}
            </p>
          </div>

          <ReceiptQRCode completion={completion} />

          <div className="my-8 border-t border-dashed border-[#6F4E37]/20" />

          {completion.reviewAllowed ? (
            <CustomerRatingForm
              onSubmit={handleSubmit}
              onSkip={handleSkip}
              isSubmitting={isSubmitting}
              pendingReview={pendingReview}
              error={reviewError}
            />
          ) : (
            <button
              onClick={handleSkip}
              className="min-h-14 w-full rounded-2xl bg-[#6F4E37] px-6 text-white"
            >
              Finish Experience
            </button>
          )}
        </section>

        <div className="mt-6 flex items-center justify-center gap-2 text-xs text-[#6F4E37]">
          <Timer size={17} />

          {isSubmitting
            ? "Saving your feedback..."
            : `Automatically finishes after ${remaining}s of inactivity`}
        </div>

        <div className="mx-auto mt-3 h-1.5 max-w-xs overflow-hidden rounded-full bg-[#E7D8C8]">
          <div
            className="h-full rounded-full bg-[#C68E58] transition-all duration-300"
            style={{
              width: `${
                (remaining / INACTIVITY_SECONDS) * 100
              }%`,
            }}
          />
        </div>
      </main>
    </div>
  );
}