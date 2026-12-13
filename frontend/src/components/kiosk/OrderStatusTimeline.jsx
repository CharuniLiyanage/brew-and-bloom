import {
  ClipboardCheck,
  CheckCircle2,
  Coffee,
  BellRing,
  Utensils,
  CircleCheckBig,
  XCircle,
} from "lucide-react";

const steps = [
  {
    status: "PENDING",
    label: "Received",
    icon: ClipboardCheck,
  },
  {
    status: "CONFIRMED",
    label: "Confirmed",
    icon: CheckCircle2,
  },
  {
    status: "PREPARING",
    label: "Preparing",
    icon: Coffee,
  },
  {
    status: "READY",
    label: "Ready",
    icon: BellRing,
  },
  {
    status: "SERVED",
    label: "Served",
    icon: Utensils,
  },
  {
    status: "COMPLETED",
    label: "Completed",
    icon: CircleCheckBig,
  },
];

export default function OrderStatusTimeline({ status }) {
  if (status === "CANCELLED") {
    return (
      <div className="flex items-center gap-3 rounded-xl bg-red-50 p-4 text-sm font-medium text-red-700">
        <XCircle size={23} />
        This order has been cancelled.
      </div>
    );
  }

  const activeIndex = steps.findIndex(
    (step) => step.status === status
  );

  return (
    <div className="grid grid-cols-3 gap-y-5 sm:grid-cols-6">
      {steps.map((step, index) => {
        const Icon = step.icon;
        const completed = index < activeIndex;
        const active = index === activeIndex;

        return (
          <div
            key={step.status}
            aria-current={active ? "step" : undefined}
            className="relative flex flex-col items-center gap-2"
          >
            <div
              className={`flex h-11 w-11 items-center justify-center rounded-full border-2 ${
                completed
                  ? "border-[#9CAF88] bg-[#9CAF88] text-white"
                  : active
                    ? "border-[#C68E58] bg-[#C68E58] text-white ring-4 ring-[#C68E58]/15"
                    : "border-[#E7D8C8] bg-[#F5EFE6] text-[#A67B5B]"
              }`}
            >
              {completed ? (
                <CheckCircle2 size={21} />
              ) : (
                <Icon size={21} />
              )}
            </div>

            <span
              className={`text-center text-[10px] sm:text-xs ${
                active
                  ? "font-semibold text-[#6F4E37]"
                  : "text-[#A67B5B]"
              }`}
            >
              {step.label}
            </span>
          </div>
        );
      })}
    </div>
  );
}