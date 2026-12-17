BEGIN;

ALTER TABLE public.carts
    ADD COLUMN table_session_id UUID;

ALTER TABLE public.carts
    ALTER COLUMN user_id DROP NOT NULL;

ALTER TABLE public.carts
    ADD CONSTRAINT uk_carts_table_session
    UNIQUE (table_session_id);

ALTER TABLE public.carts
    ADD CONSTRAINT fk_carts_table_session
    FOREIGN KEY (table_session_id)
    REFERENCES public.table_sessions(id);

ALTER TABLE public.carts
    ADD CONSTRAINT chk_carts_exactly_one_owner
    CHECK (
        (
            user_id IS NOT NULL
            AND table_session_id IS NULL
        )
        OR
        (
            user_id IS NULL
            AND table_session_id IS NOT NULL
        )
    );

ALTER TABLE public.carts
    ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.cart_items
    ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.cart_item_customizations
    ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE
    public.carts,
    public.cart_items,
    public.cart_item_customizations
FROM anon, authenticated;

COMMIT;