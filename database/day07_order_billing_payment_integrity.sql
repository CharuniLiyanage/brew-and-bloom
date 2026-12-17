-- =====================================================
-- BREW & BLOOM
-- Day 07 - Order, Billing and Payment Integrity
-- =====================================================

BEGIN;

-- =====================================================
-- 01. ORDERS
-- =====================================================

ALTER TABLE public.orders

    ADD CONSTRAINT chk_orders_amounts
    CHECK (
        subtotal >= 0
        AND total_amount >= 0
        AND subtotal = total_amount
    ),

    ADD CONSTRAINT chk_orders_currency
    CHECK (currency = 'LKR'),

    ADD CONSTRAINT chk_orders_cancellation
    CHECK (
        (
            status = 'CANCELLED'
            AND cancelled_at IS NOT NULL
            AND cancellation_reason IS NOT NULL
            AND length(btrim(cancellation_reason)) > 0
        )
        OR
        (
            status <> 'CANCELLED'
            AND cancelled_at IS NULL
            AND cancellation_reason IS NULL
        )
    ),

    ADD CONSTRAINT chk_orders_completion
    CHECK (
        (
            status = 'COMPLETED'
            AND completed_at IS NOT NULL
            AND served_at IS NOT NULL
        )
        OR
        (
            status <> 'COMPLETED'
            AND completed_at IS NULL
        )
    );


-- =====================================================
-- 02. ORDER ITEMS
-- =====================================================

ALTER TABLE public.order_items

    ADD CONSTRAINT chk_order_items_amounts
    CHECK (
        base_price >= 0
        AND customization_total >= 0
        AND unit_price >= 0
        AND total_price >= 0
    ),

    ADD CONSTRAINT chk_order_items_unit_price
    CHECK (
        unit_price = base_price + customization_total
    ),

    ADD CONSTRAINT chk_order_items_total_price
    CHECK (
        total_price = unit_price * quantity
    ),

    ADD CONSTRAINT fk_order_items_size_product
    FOREIGN KEY (product_size_id, product_id)
    REFERENCES public.product_sizes (id, product_id);


-- =====================================================
-- 03. ORDER ITEM CUSTOMIZATIONS
-- =====================================================

ALTER TABLE public.order_item_customizations

    ADD CONSTRAINT chk_order_customizations_price
    CHECK (
        additional_price >= 0
    );


-- =====================================================
-- 04. BILLS
-- =====================================================

ALTER TABLE public.bills

    ADD CONSTRAINT chk_bills_amounts
    CHECK (
        subtotal >= 0
        AND total_amount >= 0
        AND paid_amount >= 0
        AND subtotal = total_amount
        AND paid_amount <= total_amount
    ),

    ADD CONSTRAINT chk_bills_currency
    CHECK (
        currency = 'LKR'
    ),

    ADD CONSTRAINT chk_bills_payment_state
    CHECK (
        (
            status = 'UNPAID'
            AND paid_amount = 0
            AND paid_at IS NULL
            AND cancelled_at IS NULL
        )
        OR
        (
            status = 'PAID'
            AND paid_amount = total_amount
            AND paid_at IS NOT NULL
            AND cancelled_at IS NULL
        )
        OR
        (
            status = 'CANCELLED'
            AND paid_amount = 0
            AND paid_at IS NULL
            AND cancelled_at IS NOT NULL
        )
    );


-- =====================================================
-- 05. PAYMENTS
-- =====================================================

ALTER TABLE public.payments

    ADD CONSTRAINT chk_payments_amounts
    CHECK (
        amount >= 0
        AND (
            received_amount IS NULL
            OR received_amount >= 0
        )
        AND (
            change_amount IS NULL
            OR change_amount >= 0
        )
    ),

    ADD CONSTRAINT chk_payments_currency
    CHECK (
        currency = 'LKR'
    ),

    ADD CONSTRAINT chk_payments_confirmation
    CHECK (
        status <> 'CONFIRMED'
        OR
        (
            confirmed_by IS NOT NULL
            AND confirmed_at IS NOT NULL
            AND failure_reason IS NULL
        )
    ),

    ADD CONSTRAINT chk_payments_method_amounts
    CHECK (
        status <> 'CONFIRMED'
        OR
        (
            (
                payment_method = 'CASH'
                AND received_amount IS NOT NULL
                AND change_amount IS NOT NULL
                AND received_amount >= amount
                AND change_amount =
                    received_amount - amount
                AND transaction_reference IS NULL
            )
            OR
            (
                payment_method = 'CARD'
                AND amount > 0
                AND received_amount IS NULL
                AND change_amount IS NOT NULL
                AND change_amount = 0
                AND transaction_reference IS NOT NULL
                AND length(
                    btrim(transaction_reference)
                ) > 0
            )
        )
    );


-- =====================================================
-- 06. PREVENT DUPLICATE CONFIRMED PAYMENTS
-- =====================================================

CREATE UNIQUE INDEX uk_payments_confirmed_bill
ON public.payments (bill_id)
WHERE status = 'CONFIRMED';


-- =====================================================
-- 07. ENABLE ROW LEVEL SECURITY
-- =====================================================

ALTER TABLE public.orders
ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.order_items
ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.order_item_customizations
ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.bills
ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.payments
ENABLE ROW LEVEL SECURITY;


-- =====================================================
-- 08. RESTRICT DIRECT CLIENT ACCESS
-- =====================================================

REVOKE ALL PRIVILEGES ON TABLE
    public.orders,
    public.order_items,
    public.order_item_customizations,
    public.bills,
    public.payments
FROM PUBLIC, anon, authenticated;


COMMIT;