import { Info } from "lucide-react";

export default function ServiceChargeNotice({
  className = "",
}) {
  return (
    <div
      className={`flex items-start gap-3 rounded-2xl border border-[#C68E58]/30 bg-[#C68E58]/10 p-4 ${className}`}
    >
      <Info
        size={20}
        className="mt-0.5 shrink-0 text-[#6F4E37]"
      />

      <div>
        <p className="text-sm font-semibold text-[#2D1B14]">
          Service charge information
        </p>

        <p className="mt-1 text-xs leading-relaxed text-[#6F4E37]">
          A 5% service charge, capped at LKR 250.00,
          will be added once to your final table bill.
        </p>
      </div>
    </div>
  );
}