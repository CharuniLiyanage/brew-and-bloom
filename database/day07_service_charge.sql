BEGIN;

-- Preserve existing bills with a zero service charge.

ALTER TABLE public.bills
ADD COLUMN service_charge NUMERIC(19, 2)
NOT NULL DEFAULT 0;

ALTER TABLE public.bills
ADD COLUMN service_charge_rate NUMERIC(5, 2)
NOT NULL DEFAULT 0;

-- Replace the previous subtotal = total constraint.

ALTER TABLE public.bills
DROP CONSTRAINT chk_bills_amounts;

ALTER TABLE public.bills
ADD CONSTRAINT chk_bills_amounts
CHECK (
    subtotal >= 0
    AND service_charge >= 0
    AND service_charge <= 250.00
    AND total_amount >= 0
    AND paid_amount >= 0
    AND total_amount = subtotal + service_charge
    AND paid_amount <= total_amount
);

-- Validate the saved service charge policy.
-- Rate 0 preserves historical bills.
-- Rate 5 applies to newly generated bills.

ALTER TABLE public.bills
ADD CONSTRAINT chk_bills_service_charge
CHECK (
    service_charge_rate IN (0.00, 5.00)
    AND service_charge = LEAST(
        ROUND(
            subtotal * service_charge_rate / 100,
            2
        ),
        250.00
    )
);

COMMIT;