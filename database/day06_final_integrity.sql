BEGIN;

-- =========================================
-- BREW & BLOOM
-- DAY 06 - FINAL DATABASE INTEGRITY
-- =========================================


-- 1. Only one active device per table

CREATE UNIQUE INDEX IF NOT EXISTS
    uk_table_devices_active_table
ON public.table_devices (table_id)
WHERE status = 'ACTIVE';


-- 2. Only one open session per table

CREATE UNIQUE INDEX IF NOT EXISTS
    uk_table_sessions_open_table
ON public.table_sessions (table_id)
WHERE status IN ('ACTIVE', 'BILL_REQUESTED');


-- 3. Only one open session per device

CREATE UNIQUE INDEX IF NOT EXISTS
    uk_table_sessions_open_device
ON public.table_sessions (device_id)
WHERE status IN ('ACTIVE', 'BILL_REQUESTED');


-- 4. Device and table consistency

ALTER TABLE public.table_devices
ADD CONSTRAINT uk_table_devices_id_table
UNIQUE (id, table_id);

ALTER TABLE public.table_sessions
ADD CONSTRAINT fk_table_sessions_device_table
FOREIGN KEY (device_id, table_id)
REFERENCES public.table_devices (id, table_id);


-- 5. Product and selected size consistency

ALTER TABLE public.product_sizes
ADD CONSTRAINT uk_product_sizes_id_product
UNIQUE (id, product_id);

ALTER TABLE public.cart_items
ADD CONSTRAINT fk_cart_items_size_product
FOREIGN KEY (product_size_id, product_id)
REFERENCES public.product_sizes (id, product_id);


-- 6. Enable Row Level Security

ALTER TABLE public.carts
ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.cart_items
ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.cart_item_customizations
ENABLE ROW LEVEL SECURITY;


-- 7. Restrict direct Supabase client access

REVOKE ALL PRIVILEGES ON TABLE
    public.carts,
    public.cart_items,
    public.cart_item_customizations,
    public.cafe_tables,
    public.table_devices,
    public.table_sessions
FROM anon, authenticated;


COMMIT;