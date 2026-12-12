-- =====================================================
-- BREW & BLOOM
-- Shopping Cart Database Integrity Constraints
-- =====================================================

BEGIN;


-- =====================================================
-- 01. ONE CART PER CUSTOMER
-- =====================================================

CREATE UNIQUE INDEX IF NOT EXISTS ux_carts_user_id
ON public.carts (user_id);


-- =====================================================
-- 02. CART ITEM QUANTITY
-- =====================================================

ALTER TABLE public.cart_items
DROP CONSTRAINT IF EXISTS chk_cart_items_quantity;

ALTER TABLE public.cart_items
ADD CONSTRAINT chk_cart_items_quantity
CHECK (quantity BETWEEN 1 AND 20);


-- =====================================================
-- 03. SPECIAL INSTRUCTIONS LENGTH
-- =====================================================

ALTER TABLE public.cart_items
DROP CONSTRAINT IF EXISTS chk_cart_items_instructions;

ALTER TABLE public.cart_items
ADD CONSTRAINT chk_cart_items_instructions
CHECK (
    special_instructions IS NULL
    OR CHAR_LENGTH(special_instructions) <= 500
);


-- =====================================================
-- 04. PREVENT DUPLICATE CUSTOMIZATION OPTIONS
-- =====================================================

CREATE UNIQUE INDEX IF NOT EXISTS
ux_cart_item_customization_option
ON public.cart_item_customizations (
    cart_item_id,
    customization_option_id
);


-- =====================================================
-- 05. PRODUCT SIZE OWNERSHIP
-- =====================================================

CREATE UNIQUE INDEX IF NOT EXISTS
ux_product_sizes_id_product_id
ON public.product_sizes (
    id,
    product_id
);

ALTER TABLE public.cart_items
DROP CONSTRAINT IF EXISTS fk_cart_item_size_product;

ALTER TABLE public.cart_items
ADD CONSTRAINT fk_cart_item_size_product
FOREIGN KEY (
    product_size_id,
    product_id
)
REFERENCES public.product_sizes (
    id,
    product_id
)
ON DELETE RESTRICT;


-- =====================================================
-- 06. CART TIMESTAMP VALIDATION
-- =====================================================

ALTER TABLE public.carts
DROP CONSTRAINT IF EXISTS chk_carts_timestamps;

ALTER TABLE public.carts
ADD CONSTRAINT chk_carts_timestamps
CHECK (
    updated_at >= created_at
);


-- =====================================================
-- 07. CART ITEM TIMESTAMP VALIDATION
-- =====================================================

ALTER TABLE public.cart_items
DROP CONSTRAINT IF EXISTS chk_cart_items_timestamps;

ALTER TABLE public.cart_items
ADD CONSTRAINT chk_cart_items_timestamps
CHECK (
    updated_at >= created_at
);


-- =====================================================
-- 08. ROW LEVEL SECURITY
-- =====================================================

ALTER TABLE public.carts
ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.cart_items
ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.cart_item_customizations
ENABLE ROW LEVEL SECURITY;


-- =====================================================
-- 09. RESTRICT DIRECT SUPABASE CLIENT ACCESS
-- =====================================================

REVOKE ALL PRIVILEGES
ON TABLE
    public.carts,
    public.cart_items,
    public.cart_item_customizations
FROM anon, authenticated;


COMMIT;


-- =====================================================
-- END OF SCRIPT
-- =====================================================