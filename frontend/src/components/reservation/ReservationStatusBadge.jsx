import {
  Clock3,
  CheckCircle2,
  LogIn,
  CircleCheck,
  XCircle,
  UserX,
  TimerOff,
  Ban,
} from "lucide-react";

import {
  RESERVATION_STATUS_LABELS,
} from "../../utils/reservationUtils";

const STATUS_CONFIG = {
  PENDING: {
    icon: Clock3,
    style: "border-amber-200 bg-amber-50 text-amber-700",
  },
  CONFIRMED: {
    icon: CheckCircle2,
    style: "border-green-200 bg-green-50 text-green-700",
  },
  CHECKED_IN: {
    icon: LogIn,
    style: "border-blue-200 bg-blue-50 text-blue-700",
  },
  COMPLETED: {
    icon: CircleCheck,
    style: "border-emerald-200 bg-emerald-50 text-emerald-700",
  },
  CANCELLED: {
    icon: XCircle,
    style: "border-red-200 bg-red-50 text-red-700",
  },
  REJECTED: {
    icon: Ban,
    style: "border-red-200 bg-red-50 text-red-700",
  },
  NO_SHOW: {
    icon: UserX,
    style: "border-orange-200 bg-orange-50 text-orange-700",
  },
  EXPIRED: {
    icon: TimerOff,
    style: "border-gray-200 bg-gray-100 text-gray-600",
  },
};

export default function ReservationStatusBadge({
  status,
}) {
  const config = STATUS_CONFIG[status] || {
    icon: Clock3,
    style: "border-gray-200 bg-gray-100 text-gray-600",
  };

  const Icon = config.icon;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium ${config.style}`}
    >
      <Icon size={14} className="shrink-0" />

      {RESERVATION_STATUS_LABELS[status] ||
        status ||
        "Unknown"}
    </span>
  );
}