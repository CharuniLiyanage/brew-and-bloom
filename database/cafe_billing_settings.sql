-- Brew & Bloom: singleton billing settings.
-- This migration preserves the original 5% / LKR 250 cap policy by default.
BEGIN;
CREATE TABLE IF NOT EXISTS public.cafe_billing_settings (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    service_charge_enabled BOOLEAN NOT NULL DEFAULT TRUE,
    updated_by UUID REFERENCES public.users(id) ON DELETE RESTRICT,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
INSERT INTO public.cafe_billing_settings (id, service_charge_enabled)
VALUES (1, TRUE)
ON CONFLICT (id) DO NOTHING;
ALTER TABLE public.cafe_billing_settings ENABLE ROW LEVEL SECURITY;
REVOKE ALL PRIVILEGES ON TABLE public.cafe_billing_settings FROM anon, authenticated;
COMMIT;

SELECT id, service_charge_enabled, updated_at
FROM public.cafe_billing_settings;
