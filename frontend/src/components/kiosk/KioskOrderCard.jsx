import { Coffee, Clock3 } from "lucide-react";
import OrderStatusTimeline from "./OrderStatusTimeline";

function money(value) {
  return `LKR ${Number(value).toLocaleString("en-LK", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

const descriptions = {
  PENDING: "Your order has been received",
  CONFIRMED: "Our team has confirmed your order",
  PREPARING: "Your order is being prepared",
  READY: "Your order is ready",
  SERVED: "Enjoy your delicious order!",
  COMPLETED: "Order completed",
  CANCELLED: "Order cancelled",
};

export default function KioskOrderCard({ order }) {
  return (
    <article className="overflow-hidden rounded-3xl border border-[#6F4E37]/10 bg-[#FFFCF8] shadow-sm">
      <div className="p-5 sm:p-7">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-[#A67B5B]">
              Order #{order.orderNumber.slice(-8)}
            </p>

            <h2 className="mt-2 text-lg font-semibold text-[#2D1B14] sm:text-xl">
              {descriptions[order.status] || order.status}
            </h2>

            <p className="mt-2 flex items-center gap-2 text-xs text-[#A67B5B]">
              <Clock3 size={14} />

              {new Date(order.createdAt).toLocaleString(
                "en-LK",
                {
                  timeZone: "Asia/Colombo",
                  dateStyle: "medium",
                  timeStyle: "short",
                }
              )}
            </p>
          </div>

          <span
            className={`rounded-full px-4 py-2 text-xs font-semibold ${
              order.status === "CANCELLED"
                ? "bg-red-50 text-red-700"
                : ["SERVED", "COMPLETED"].includes(order.status)
                  ? "bg-[#9CAF88]/20 text-[#55764B]"
                  : "bg-[#C68E58]/15 text-[#6F4E37]"
            }`}
          >
            {order.status}
          </span>
        </div>

        <div className="my-6 rounded-2xl bg-[#F5EFE6]/60 p-4 sm:p-6">
          <OrderStatusTimeline status={order.status} />
        </div>

        <div className="divide-y divide-[#6F4E37]/10">
          {order.items.map((item) => (
            <div
              key={item.id}
              className="flex min-w-0 items-start gap-3 py-4"
            >
              <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[#E7D8C8] sm:h-20 sm:w-20">
                {item.productImageUrl ? (
                  <img
                    src={item.productImageUrl}
                    alt={item.productName}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <Coffee
                    size={30}
                    className="text-[#A67B5B]"
                  />
                )}
              </div>

              <div className="min-w-0 flex-1">
                <h3 className="break-words font-semibold text-[#2D1B14]">
                  {item.productName}
                </h3>

                <p className="mt-1 text-xs text-[#6F4E37]">
                  {item.sizeName
                    ? `${item.sizeName} · `
                    : ""}
                  Quantity: {item.quantity}
                </p>

                {item.selectedCustomizations?.length > 0 && (
                  <p className="mt-2 break-words text-xs leading-relaxed text-[#A67B5B]">
                    {item.selectedCustomizations
                      .map((option) => option.optionName)
                      .join(", ")}
                  </p>
                )}

                {item.specialInstructions && (
                  <p className="mt-2 break-words text-xs italic text-[#6F4E37]">
                    Note: {item.specialInstructions}
                  </p>
                )}

                <p className="mt-2 text-sm font-semibold text-[#6F4E37]">
                  {money(item.totalPrice)}
                </p>
              </div>
            </div>
          ))}
        </div>

        {order.cancellationReason && (
          <p className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">
            {order.cancellationReason}
          </p>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#6F4E37]/10 bg-[#F5EFE6]/60 px-5 py-5 sm:px-7">
        <span className="text-sm font-medium text-[#6F4E37]">
          Order total
        </span>

        <strong className="text-xl text-[#2D1B14]">
          {money(order.totalAmount)}
        </strong>
      </div>
    </article>
  );
}