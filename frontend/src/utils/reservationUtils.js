export const CAFE_TIME_ZONE = "Asia/Colombo";

export const RESERVATION_STATUS = {
  PENDING: "PENDING",
  CONFIRMED: "CONFIRMED",
  CHECKED_IN: "CHECKED_IN",
  COMPLETED: "COMPLETED",
  CANCELLED: "CANCELLED",
  REJECTED: "REJECTED",
  NO_SHOW: "NO_SHOW",
  EXPIRED: "EXPIRED",
};

export const RESERVATION_STATUS_LABELS = {
  PENDING: "Awaiting Confirmation",
  CONFIRMED: "Confirmed",
  CHECKED_IN: "Checked In",
  COMPLETED: "Completed",
  CANCELLED: "Cancelled",
  REJECTED: "Rejected",
  NO_SHOW: "No Show",
  EXPIRED: "Expired",
};

export const getCafeToday = () => {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: CAFE_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());

  const getPart = (type) =>
    parts.find((part) => part.type === type)?.value;

  return `${getPart("year")}-${getPart("month")}-${getPart("day")}`;
};

export const addDays = (date, days) => {
  if (!date) return "";

  const value = new Date(`${date}T00:00:00Z`);

  if (Number.isNaN(value.getTime())) return "";

  value.setUTCDate(value.getUTCDate() + Number(days));

  return value.toISOString().slice(0, 10);
};

export const formatReservationDate = (value) => {
  if (!value) return "—";

  const date = new Date(
    value.length === 10
      ? `${value}T00:00:00+05:30`
      : value
  );

  if (Number.isNaN(date.getTime())) return "—";

  return new Intl.DateTimeFormat("en-GB", {
    timeZone: CAFE_TIME_ZONE,
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
};

export const formatReservationTime = (value) => {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return new Intl.DateTimeFormat("en-US", {
    timeZone: CAFE_TIME_ZONE,
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  }).format(date);
};

export const formatTimeSlot = (value) => {
  if (!value) return "—";

  const [hours, minutes] = value.split(":").map(Number);

  if (
    !Number.isInteger(hours) ||
    !Number.isInteger(minutes) ||
    hours < 0 ||
    hours > 23 ||
    minutes < 0 ||
    minutes > 59
  ) {
    return "—";
  }

  const period = hours >= 12 ? "PM" : "AM";

  const displayHour = hours % 12 || 12;

  return `${String(displayHour).padStart(2, "0")}:${String(
    minutes
  ).padStart(2, "0")} ${period}`;
};

export const formatTimeRange = (startAt, endAt) =>
  `${formatReservationTime(startAt)} – ${formatReservationTime(endAt)}`;

export const getCustomerFullName = (user) =>
  [user?.firstName, user?.lastName]
    .filter(Boolean)
    .join(" ")
    .trim();

export const getReservationError = (
  error,
  fallback = "Something went wrong. Please try again."
) => {
  const status = error.response?.status;

  if (status === 401) {
    return "Your session has expired. Please sign in again.";
  }

  if (status === 403) {
    return "You do not have permission to perform this action.";
  }

  if (status === 409) {
    return (
      error.response?.data?.message ||
      "Availability has changed. Please select another time."
    );
  }

  return (
    error.response?.data?.message ||
    error.message ||
    fallback
  );
};

export const isUpcomingReservation = (reservation) => {
  if (!reservation?.startAt) return false;

  return (
    ["PENDING", "CONFIRMED"].includes(reservation.status) &&
    new Date(reservation.startAt).getTime() > Date.now()
  );
};