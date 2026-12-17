BEGIN;
CREATE TABLE IF NOT EXISTS public.loyalty_accounts (
    customer_id uuid PRIMARY KEY REFERENCES public.users(id) ON DELETE RESTRICT,
    points bigint NOT NULL DEFAULT 0 CHECK (points >= 0),
    updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS public.loyalty_vouchers (
    id uuid PRIMARY KEY,
    customer_id uuid NOT NULL REFERENCES public.loyalty_accounts(customer_id) ON DELETE RESTRICT,
    request_id uuid NOT NULL,
    points_cost bigint NOT NULL CHECK (points_cost > 0),
    reward_name varchar(150) NOT NULL,
    issued_at timestamptz NOT NULL DEFAULT now(),
    redeemed_at timestamptz,
    redeemed_by uuid REFERENCES public.users(id) ON DELETE RESTRICT,
    UNIQUE (customer_id, request_id),
    CHECK ((redeemed_at IS NULL) = (redeemed_by IS NULL))
);
CREATE TABLE IF NOT EXISTS public.loyalty_entries (
    id uuid PRIMARY KEY,
    customer_id uuid NOT NULL REFERENCES public.loyalty_accounts(customer_id) ON DELETE RESTRICT,
    bill_id uuid UNIQUE REFERENCES public.bills(id) ON DELETE RESTRICT,
    voucher_id uuid UNIQUE REFERENCES public.loyalty_vouchers(id) ON DELETE RESTRICT,
    points_change bigint NOT NULL CHECK (points_change <> 0),
    created_at timestamptz NOT NULL DEFAULT now(),
    CHECK ((bill_id IS NOT NULL AND voucher_id IS NULL AND points_change > 0)
        OR (bill_id IS NULL AND voucher_id IS NOT NULL AND points_change < 0))
);
CREATE INDEX IF NOT EXISTS idx_loyalty_entries_customer ON public.loyalty_entries(customer_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_loyalty_vouchers_customer ON public.loyalty_vouchers(customer_id, issued_at DESC);
ALTER TABLE public.loyalty_accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.loyalty_vouchers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.loyalty_entries ENABLE ROW LEVEL SECURITY;
REVOKE ALL PRIVILEGES ON TABLE public.loyalty_accounts, public.loyalty_vouchers, public.loyalty_entries FROM anon, authenticated;
COMMIT;
