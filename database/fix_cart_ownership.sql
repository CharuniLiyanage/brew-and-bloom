BEGIN;

-- Allow table session-based carts.
ALTER TABLE public.carts
ALTER COLUMN user_id DROP NOT NULL;

-- Ensure each cart has exactly one owner.
ALTER TABLE public.carts
ADD CONSTRAINT chk_carts_exactly_one_owner
CHECK (
    (user_id IS NOT NULL AND table_session_id IS NULL)
    OR
    (user_id IS NULL AND table_session_id IS NOT NULL)
);

COMMIT;