import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";

import {
  CalendarDays,
  UsersRound,
  UserRound,
  Mail,
  Phone,
  MessageSquare,
  Coffee,
  Clock3,
  ArrowLeft,
  AlertCircle,
  LoaderCircle,
  RefreshCw,
  Minus,
  Plus,
  ShieldCheck,
  CalendarCheck,
} from "lucide-react";

import useAuthStore from "../../store/authStore";

import reservationService from "../../services/reservationService";

import ReservationTimeSlots from "../../components/reservation/ReservationTimeSlots";
import ReservationSummary from "../../components/reservation/ReservationSummary";
import ReservationSuccess from "../../components/reservation/ReservationSuccess";

import {
  getCafeToday,
  addDays,
  formatTimeSlot,
  getCustomerFullName,
  getReservationError,
} from "../../utils/reservationUtils";

const FORM_ID = "reservation-form";

const PHONE_PATTERN = /^[+]?[0-9 ()-]{7,20}$/;

export default function ReservationPage() {
  const user = useAuthStore((state) => state.user);

  const [settings, setSettings] = useState(null);
  const [settingsLoading, setSettingsLoading] = useState(true);
  const [settingsError, setSettingsError] = useState("");
  const [settingsRetry, setSettingsRetry] = useState(0);

  const [date, setDate] = useState(getCafeToday);
  const [guestCount, setGuestCount] = useState(2);
  const [selectedTime, setSelectedTime] = useState("");

  const [availability, setAvailability] = useState(null);
  const [availabilityLoading, setAvailabilityLoading] =
    useState(false);

  const [availabilityError, setAvailabilityError] =
    useState("");

  const [availabilityRetry, setAvailabilityRetry] =
    useState(0);

  const [customerName, setCustomerName] = useState(
    getCustomerFullName(user)
  );

  const [customerPhone, setCustomerPhone] = useState(
    user?.phoneNumber || ""
  );

  const customerEmail = user?.email || "";

  const [specialRequests, setSpecialRequests] =
    useState("");

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [creationResult, setCreationResult] =
    useState(null);

  const submittingRef = useRef(false);
  const contactEdited = useRef(false);
  const errorRef = useRef(null);

  const today = getCafeToday();

  const maximumDate = addDays(
    today,
    settings?.advanceBookingDays ?? 30
  );

  const maximumGuests = settings?.maximumGuests ?? 20;

  // ==========================================
  // PREFILL CUSTOMER DETAILS
  // ==========================================

  useEffect(() => {
    if (!contactEdited.current && user) {
      setCustomerName(getCustomerFullName(user));
      setCustomerPhone(user.phoneNumber || "");
    }
  }, [user]);

  // ==========================================
  // LOAD RESERVATION SETTINGS
  // ==========================================

  useEffect(() => {
    const controller = new AbortController();

    const loadSettings = async () => {
      setSettingsLoading(true);
      setSettingsError("");

      try {
        const data = await reservationService.getSettings(
          controller.signal
        );

        if (controller.signal.aborted) return;

        setSettings(data);

        setGuestCount((current) =>
          Math.max(
            1,
            Math.min(current, data.maximumGuests)
          )
        );
      } catch (error) {
        if (controller.signal.aborted) return;

        setSettingsError(
          getReservationError(
            error,
            "Unable to load reservation settings."
          )
        );
      } finally {
        if (!controller.signal.aborted) {
          setSettingsLoading(false);
        }
      }
    };

    loadSettings();

    return () => controller.abort();
  }, [settingsRetry]);

  // ==========================================
  // LOAD TABLE AVAILABILITY
  // ==========================================

  useEffect(() => {
    setAvailability(null);
    setSelectedTime("");
    setAvailabilityError("");

    if (
      !settings?.reservationEnabled ||
      !date ||
      date < today ||
      date > maximumDate ||
      guestCount < 1 ||
      guestCount > maximumGuests
    ) {
      setAvailabilityLoading(false);
      return;
    }

    const controller = new AbortController();

    const loadAvailability = async () => {
      setAvailabilityLoading(true);

      try {
        const data =
          await reservationService.getAvailability(
            date,
            guestCount,
            controller.signal
          );

        if (controller.signal.aborted) return;

        setAvailability(data);
      } catch (error) {
        if (controller.signal.aborted) return;

        setAvailabilityError(
          getReservationError(
            error,
            "Unable to check table availability."
          )
        );
      } finally {
        if (!controller.signal.aborted) {
          setAvailabilityLoading(false);
        }
      }
    };

    loadAvailability();

    return () => controller.abort();
  }, [
    settings,
    date,
    guestCount,
    today,
    maximumDate,
    maximumGuests,
    availabilityRetry,
  ]);

  // ==========================================
  // DERIVED FORM VALUES
  // ==========================================

  const availabilityMatchesSelection =
    availability?.reservationDate === date &&
    Number(availability?.guestCount) === guestCount;

  const slots = availabilityMatchesSelection
    ? availability?.slots || []
    : [];

  const selectedSlot = slots.find(
    (slot) =>
      slot.startTime === selectedTime &&
      slot.available
  );

  const validDate =
    Boolean(date) &&
    date >= today &&
    date <= maximumDate;

  const validCustomerName =
    customerName.trim().length > 0 &&
    customerName.trim().length <= 150;

  const validPhone = PHONE_PATTERN.test(
    customerPhone.trim()
  );

  const canSubmit = Boolean(
    settings?.reservationEnabled &&
      availability?.reservationEnabled &&
      availabilityMatchesSelection &&
      !settingsLoading &&
      !settingsError &&
      !availabilityLoading &&
      !availabilityError &&
      validDate &&
      guestCount >= 1 &&
      guestCount <= maximumGuests &&
      selectedSlot &&
      validCustomerName &&
      customerEmail &&
      validPhone &&
      specialRequests.length <= 1000 &&
      !submitting
  );

  // ==========================================
  // FORM HANDLERS
  // ==========================================

  const handleDateChange = (event) => {
    setDate(event.target.value);
    setSelectedTime("");
    setAvailability(null);
    setSubmitError("");
  };

  const handleGuestChange = (value) => {
    const nextValue = Math.max(
      1,
      Math.min(value, maximumGuests)
    );

    setGuestCount(nextValue);
    setSelectedTime("");
    setAvailability(null);
    setSubmitError("");
  };

  const handleTimeSelect = (time) => {
    setSelectedTime(time);
    setSubmitError("");
  };

  const refreshAvailability = () => {
    setSelectedTime("");
    setAvailability(null);

    setAvailabilityRetry(
      (current) => current + 1
    );
  };

  // ==========================================
  // CREATE RESERVATION
  // ==========================================

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (submittingRef.current) return;

    setSubmitError("");

    if (!canSubmit) {
      setSubmitError(
        "Please complete all required details and select an available time."
      );

      requestAnimationFrame(() =>
        errorRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "center",
        })
      );

      return;
    }

    submittingRef.current = true;
    setSubmitting(true);

    const payload = {
      customerName: customerName.trim(),
      customerEmail: customerEmail.trim(),
      customerPhone: customerPhone.trim(),
      guestCount,
      reservationDate: date,
      startTime: selectedSlot.startTime,
      specialRequests:
        specialRequests.trim() || null,
    };

    try {
      const result =
        await reservationService.createReservation(
          payload
        );

      setCreationResult(result);

      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });
    } catch (error) {
      setSubmitError(
        getReservationError(
          error,
          "Unable to create your reservation."
        )
      );

      refreshAvailability();

      requestAnimationFrame(() =>
        errorRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "center",
        })
      );
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  };

  // ==========================================
  // BOOK ANOTHER TABLE
  // ==========================================

  const handleBookAnother = () => {
    setCreationResult(null);
    setDate(getCafeToday());

    setGuestCount(
      Math.min(2, maximumGuests)
    );

    setSelectedTime("");
    setSpecialRequests("");
    setSubmitError("");

    refreshAvailability();

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // ==========================================
  // SUCCESS SCREEN
  // ==========================================

  if (creationResult?.reservation) {
    return (
      <ReservationSuccess
        reservation={creationResult.reservation}
        message={creationResult.message}
        onBookAnother={handleBookAnother}
      />
    );
  }

  // ==========================================
  // MAIN PAGE
  // ==========================================

  return (
    <div className="min-h-screen bg-cream">

      {/* HERO SECTION */}

      <section className="relative isolate overflow-hidden bg-espresso">

        <div
          className="absolute inset-0 -z-20 bg-cover bg-center"
          style={{
            backgroundImage:
              `url("${import.meta.env.BASE_URL}images/reservation-bg.jpg")`,
          }}
        />

        <div className="absolute inset-0 -z-10 bg-linear-to-r from-espresso/95 via-espresso/80 to-espresso/35" />

        <div className="section-container py-16 md:py-24">

          <Link
            to="/"
            className="mb-8 inline-flex items-center gap-2 text-xs font-medium text-cream/80 transition-colors hover:text-white"
          >
            <ArrowLeft size={16} />
            Back to Home
          </Link>

          <div className="max-w-2xl">

            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.25em] text-caramel">
              <Coffee size={18} />
              Make time for good moments
            </div>

            <h1 className="mt-5 text-4xl font-semibold leading-tight text-soft-white sm:text-5xl md:text-6xl">
              A table just
              <span className="block text-caramel">
                for you.
              </span>
            </h1>

            <p className="mt-5 max-w-lg text-sm leading-relaxed text-cream/85 md:text-base">
              Whether it's a quiet coffee break,
              a catch-up with friends, or a special
              celebration, your favourite moments
              begin here.
            </p>

            <Link
              to="/my-reservations"
              className="mt-7 inline-flex items-center gap-2 rounded-xl border border-cream/30 px-5 py-3 text-xs font-medium text-cream transition-colors hover:bg-white/10"
            >
              <CalendarCheck size={17} />
              My Reservations
            </Link>

          </div>
        </div>
      </section>

      {/* SHOP INFORMATION */}

      <section className="border-b border-border bg-soft-white">

        <div className="section-container grid gap-5 py-6 sm:grid-cols-3">

          <div className="flex items-center gap-3">

            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-coffee/10 text-coffee">
              <Clock3 size={21} />
            </div>

            <div>
              <p className="text-xs text-muted">
                Opening hours
              </p>

              <p className="mt-1 text-sm font-semibold text-espresso">
                {settings
                  ? `${formatTimeSlot(
                      settings.openingTime
                    )} â€“ ${formatTimeSlot(
                      settings.closingTime
                    )}`
                  : "Loading hours..."}
              </p>
            </div>

          </div>

          <div className="flex items-center gap-3">

            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-coffee/10 text-coffee">
              <UsersRound size={21} />
            </div>

            <div>
              <p className="text-xs text-muted">
                Group reservations
              </p>

              <p className="mt-1 text-sm font-semibold text-espresso">
                {settings
                  ? `Up to ${maximumGuests} guests`
                  : "Loading capacity..."}
              </p>
            </div>

          </div>

          <div className="flex items-center gap-3">

            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-coffee/10 text-coffee">
              <ShieldCheck size={21} />
            </div>

            <div>
              <p className="text-xs text-muted">
                Easy reservations
              </p>

              <p className="mt-1 text-sm font-semibold text-espresso">
                No advance payment
              </p>
            </div>

          </div>

        </div>
      </section>

      {/* RESERVATION CONTENT */}

      <section className="section-container py-10 md:py-16">

        {settingsLoading ? (

          <div
            role="status"
            className="flex min-h-64 flex-col items-center justify-center gap-4"
          >
            <LoaderCircle
              size={32}
              className="animate-spin text-coffee"
            />

            <p className="text-sm text-muted">
              Preparing your reservation experience...
            </p>
          </div>

        ) : settingsError ? (

          <div
            role="alert"
            className="mx-auto max-w-lg rounded-3xl border border-border bg-soft-white p-8 text-center"
          >
            <AlertCircle
              size={36}
              className="mx-auto text-danger"
            />

            <h2 className="mt-4 text-lg font-semibold text-espresso">
              Unable to load reservations
            </h2>

            <p className="mt-3 text-sm text-muted">
              {settingsError}
            </p>

            <button
              type="button"
              onClick={() =>
                setSettingsRetry(
                  (current) => current + 1
                )
              }
              className="btn-primary mt-6 inline-flex items-center gap-2"
            >
              <RefreshCw size={17} />
              Try Again
            </button>
          </div>

        ) : !settings?.reservationEnabled ? (

          <div className="mx-auto max-w-lg rounded-3xl border border-border bg-soft-white p-8 text-center">

            <Coffee
              size={40}
              className="mx-auto text-coffee"
            />

            <h2 className="mt-5 text-xl font-semibold text-espresso">
              Reservations are temporarily closed
            </h2>

            <p className="mt-3 text-sm leading-relaxed text-muted">
              Online reservations are currently unavailable.
              Please check back later.
            </p>

            <Link
              to="/menu"
              className="btn-primary mt-6 inline-flex"
            >
              Explore Our Menu
            </Link>

          </div>

        ) : (

          <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_360px]">

            <form
              id={FORM_ID}
              onSubmit={handleSubmit}
              className="min-w-0 space-y-6"
            >

              {/* STEP 01: VISIT DETAILS */}

              <div className="rounded-3xl border border-border bg-soft-white p-5 shadow-sm sm:p-7">

                <div className="mb-7 flex items-center gap-4">

                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-espresso text-sm font-semibold text-cream">
                    01
                  </div>

                  <div>
                    <h2 className="text-xl font-semibold text-espresso">
                      Plan your visit
                    </h2>

                    <p className="mt-1 text-xs text-muted">
                      Choose the perfect date and time.
                    </p>
                  </div>

                </div>

                <div className="grid gap-6 sm:grid-cols-2">

                  {/* DATE */}

                  <div>

                    <label
                      htmlFor="reservation-date"
                      className="mb-2 flex items-center gap-2 text-sm font-medium text-espresso"
                    >
                      <CalendarDays
                        size={17}
                        className="text-coffee"
                      />
                      Reservation date
                    </label>

                    <input
                      id="reservation-date"
                      type="date"
                      value={date}
                      min={today}
                      max={maximumDate}
                      onChange={handleDateChange}
                      disabled={submitting}
                      required
                      className="input-field w-full disabled:opacity-60"
                    />

                  </div>

                  {/* GUEST COUNT */}

                  <div>

                    <label
                      htmlFor="guest-count"
                      className="mb-2 flex items-center gap-2 text-sm font-medium text-espresso"
                    >
                      <UsersRound
                        size={17}
                        className="text-coffee"
                      />
                      Number of guests
                    </label>

                    <div className="flex items-center justify-between rounded-xl border border-border bg-soft-white p-2">

                      <button
                        type="button"
                        aria-label="Remove one guest"
                        disabled={
                          guestCount <= 1 ||
                          submitting
                        }
                        onClick={() =>
                          handleGuestChange(
                            guestCount - 1
                          )
                        }
                        className="flex h-9 w-9 items-center justify-center rounded-lg bg-cream text-coffee transition-colors hover:bg-coffee hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        <Minus size={17} />
                      </button>

                      <output
                        id="guest-count"
                        aria-live="polite"
                        className="text-sm font-semibold text-espresso"
                      >
                        {guestCount}{" "}
                        {guestCount === 1
                          ? "guest"
                          : "guests"}
                      </output>

                      <button
                        type="button"
                        aria-label="Add one guest"
                        disabled={
                          guestCount >= maximumGuests ||
                          submitting
                        }
                        onClick={() =>
                          handleGuestChange(
                            guestCount + 1
                          )
                        }
                        className="flex h-9 w-9 items-center justify-center rounded-lg bg-cream text-coffee transition-colors hover:bg-coffee hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        <Plus size={17} />
                      </button>

                    </div>

                  </div>

                </div>

                <div className="my-7 border-t border-border" />

                <ReservationTimeSlots
                  slots={slots}
                  selectedTime={selectedTime}
                  onSelect={handleTimeSelect}
                  loading={availabilityLoading}
                  disabled={submitting}
                  error={availabilityError}
                  message={availability?.message}
                  onRetry={refreshAvailability}
                />

              </div>

              {/* STEP 02: CUSTOMER DETAILS */}

              <div className="rounded-3xl border border-border bg-soft-white p-5 shadow-sm sm:p-7">

                <div className="mb-7 flex items-center gap-4">

                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-espresso text-sm font-semibold text-cream">
                    02
                  </div>

                  <div>
                    <h2 className="text-xl font-semibold text-espresso">
                      Your details
                    </h2>

                    <p className="mt-1 text-xs text-muted">
                      Let us know who we're welcoming.
                    </p>
                  </div>

                </div>

                <div className="space-y-5">

                  {/* NAME */}

                  <div>

                    <label
                      htmlFor="customer-name"
                      className="mb-2 flex items-center gap-2 text-sm font-medium text-espresso"
                    >
                      <UserRound
                        size={17}
                        className="text-coffee"
                      />
                      Full name
                    </label>

                    <input
                      id="customer-name"
                      type="text"
                      autoComplete="name"
                      value={customerName}
                      onChange={(event) => {
                        contactEdited.current = true;

                        setCustomerName(
                          event.target.value
                        );
                      }}
                      placeholder="Enter your full name"
                      maxLength={150}
                      required
                      disabled={submitting}
                      className="input-field w-full"
                    />

                  </div>

                  {/* EMAIL */}

                  <div>

                    <label
                      htmlFor="customer-email"
                      className="mb-2 flex items-center gap-2 text-sm font-medium text-espresso"
                    >
                      <Mail
                        size={17}
                        className="text-coffee"
                      />
                      Email address
                    </label>

                    <input
                      id="customer-email"
                      type="email"
                      value={customerEmail}
                      readOnly
                      className="input-field w-full cursor-not-allowed bg-cream/60 text-muted"
                    />

                    <p className="mt-2 flex items-center gap-1.5 text-[11px] text-muted">
                      <ShieldCheck
                        size={14}
                        className="text-success"
                      />
                      Linked to your Brew & Bloom account
                    </p>

                  </div>

                  {/* PHONE */}

                  <div>

                    <label
                      htmlFor="customer-phone"
                      className="mb-2 flex items-center gap-2 text-sm font-medium text-espresso"
                    >
                      <Phone
                        size={17}
                        className="text-coffee"
                      />
                      Phone number
                    </label>

                    <input
                      id="customer-phone"
                      type="tel"
                      autoComplete="tel"
                      value={customerPhone}
                      onChange={(event) => {
                        contactEdited.current = true;

                        setCustomerPhone(
                          event.target.value
                        );
                      }}
                      placeholder="e.g. 077 123 4567"
                      minLength={7}
                      maxLength={20}
                      required
                      disabled={submitting}
                      className="input-field w-full"
                    />

                    {customerPhone && !validPhone && (
                      <p className="mt-2 text-xs text-danger">
                        Please enter a valid phone number.
                      </p>
                    )}

                  </div>

                  {/* SPECIAL REQUESTS */}

                  <div>

                    <label
                      htmlFor="special-requests"
                      className="mb-2 flex items-center gap-2 text-sm font-medium text-espresso"
                    >
                      <MessageSquare
                        size={17}
                        className="text-coffee"
                      />
                      Special requests

                      <span className="text-xs font-normal text-muted">
                        (Optional)
                      </span>
                    </label>

                    <textarea
                      id="special-requests"
                      value={specialRequests}
                      onChange={(event) =>
                        setSpecialRequests(
                          event.target.value
                        )
                      }
                      placeholder="Celebrating something special? Let us know..."
                      rows={4}
                      maxLength={1000}
                      disabled={submitting}
                      className="input-field w-full resize-y"
                    />

                    <p className="mt-2 text-right text-[11px] text-muted">
                      {specialRequests.length}/1000
                    </p>

                  </div>

                </div>

              </div>

              {/* SUBMISSION ERROR */}

              {submitError && (
                <div
                  ref={errorRef}
                  role="alert"
                  className="flex items-start gap-3 rounded-2xl border border-danger/20 bg-danger/5 p-4"
                >
                  <AlertCircle
                    size={20}
                    className="mt-0.5 shrink-0 text-danger"
                  />

                  <div>
                    <p className="text-sm font-semibold text-danger">
                      Reservation unsuccessful
                    </p>

                    <p className="mt-1 text-xs leading-relaxed text-danger">
                      {submitError}
                    </p>
                  </div>
                </div>
              )}

            </form>

            {/* RESERVATION SUMMARY */}

            <ReservationSummary
              date={date}
              guestCount={guestCount}
              selectedSlot={selectedSlot}
              settings={settings}
              submitting={submitting}
              canSubmit={canSubmit}
              formId={FORM_ID}
            />

          </div>

        )}

      </section>

    </div>
  );
}