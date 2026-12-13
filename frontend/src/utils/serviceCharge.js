export const SERVICE_CHARGE_RATE = 5;

export const MAX_SERVICE_CHARGE = 250;

export const SERVICE_CHARGE_NOTICE =
  "A 5% service charge applies to your final table bill, capped at LKR 250.00.";

export function calculateServiceCharge(subtotal) {
  const amount = Number(subtotal);

  if (!Number.isFinite(amount) || amount < 0) {
    return 0;
  }

  const subtotalCents = Math.round(amount * 100);

  const chargeCents = Math.min(
    Math.round(
      (subtotalCents * SERVICE_CHARGE_RATE) / 100
    ),
    MAX_SERVICE_CHARGE * 100
  );

  return chargeCents / 100;
}

export function calculateEstimatedBill(subtotal) {
  const amount = Number(subtotal);

  if (!Number.isFinite(amount) || amount < 0) {
    return {
      subtotal: 0,
      serviceCharge: 0,
      totalAmount: 0,
    };
  }

  const subtotalCents = Math.round(amount * 100);

  const serviceCharge =
    calculateServiceCharge(amount);

  const chargeCents =
    Math.round(serviceCharge * 100);

  return {
    subtotal: subtotalCents / 100,
    serviceCharge,
    totalAmount:
      (subtotalCents + chargeCents) / 100,
  };
}

export function formatMoney(value) {
  return `LKR ${Number(value).toLocaleString("en-LK", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}