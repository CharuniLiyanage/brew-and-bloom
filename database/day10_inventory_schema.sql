-- Brew & Bloom | Day 10: Inventory Management
-- Schema foundation only. Stock/recipe enforcement is added in the Java backend.
-- Existing products and customizations remain orderable until tracking is enabled.
BEGIN;

-- =========================================================
-- INGREDIENTS / STOCK ITEMS
-- Quantities always use a single base unit: GRAM, MILLILITER or PIECE.
-- New items start at zero; opening stock is recorded as a STOCK_IN movement.
-- =========================================================
CREATE TABLE IF NOT EXISTS public.inventory_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(150) NOT NULL,
    description VARCHAR(500),
    unit VARCHAR(20) NOT NULL,
    current_stock NUMERIC(14, 3) NOT NULL DEFAULT 0,
    reorder_level NUMERIC(14, 3) NOT NULL DEFAULT 0,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    version BIGINT NOT NULL DEFAULT 0,

    CONSTRAINT chk_inventory_item_name
        CHECK (CHAR_LENGTH(BTRIM(name)) BETWEEN 1 AND 150),
    CONSTRAINT chk_inventory_item_unit
        CHECK (unit IN ('GRAM', 'MILLILITER', 'PIECE')),
    CONSTRAINT chk_inventory_item_stock
        CHECK (current_stock >= 0 AND reorder_level >= 0
               AND current_stock <> 'NaN'::numeric
               AND reorder_level <> 'NaN'::numeric),
    CONSTRAINT chk_inventory_item_piece_quantity
        CHECK (unit <> 'PIECE'
               OR (current_stock = TRUNC(current_stock)
                   AND reorder_level = TRUNC(reorder_level))),
    CONSTRAINT chk_inventory_item_version
        CHECK (version >= 0)
);

CREATE UNIQUE INDEX IF NOT EXISTS uq_inventory_item_name
    ON public.inventory_items (LOWER(BTRIM(name)));

CREATE INDEX IF NOT EXISTS idx_inventory_item_low_stock
    ON public.inventory_items (current_stock, reorder_level)
    WHERE is_active = TRUE AND current_stock <= reorder_level;

-- =========================================================
-- STOCK MOVEMENT AUDIT LEDGER
-- The application changes stock and inserts a movement within
-- the same transaction, holding inventory row locks.
-- Signed delta: positive = addition, negative = deduction.
-- =========================================================
CREATE TABLE IF NOT EXISTS public.inventory_stock_movements (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    inventory_item_id UUID NOT NULL
        REFERENCES public.inventory_items(id) ON DELETE RESTRICT,
    movement_type VARCHAR(30) NOT NULL,
    quantity_change NUMERIC(14, 3) NOT NULL,
    quantity_before NUMERIC(14, 3) NOT NULL,
    quantity_after NUMERIC(14, 3) NOT NULL,
    reason VARCHAR(500) NOT NULL,
    order_id UUID
        REFERENCES public.orders(id) ON DELETE RESTRICT,
    created_by UUID
        REFERENCES public.users(id) ON DELETE RESTRICT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT chk_inventory_movement_type
        CHECK (movement_type IN (
            'STOCK_IN',
            'STOCK_OUT',
            'ADJUSTMENT',
            'WASTE',
            'ORDER_DEDUCTION',
            'ORDER_RESTORATION'
        )),
    CONSTRAINT chk_inventory_movement_quantity
        CHECK (quantity_change <> 0
               AND quantity_change <> 'NaN'::numeric
               AND quantity_before <> 'NaN'::numeric
               AND quantity_after <> 'NaN'::numeric
               AND quantity_before >= 0
               AND quantity_after >= 0
               AND quantity_after = quantity_before + quantity_change),
    CONSTRAINT chk_inventory_movement_direction
        CHECK (
            (movement_type IN ('STOCK_IN', 'ORDER_RESTORATION')
                AND quantity_change > 0)
            OR (movement_type IN ('STOCK_OUT', 'WASTE', 'ORDER_DEDUCTION')
                AND quantity_change < 0)
            OR movement_type = 'ADJUSTMENT'
        ),
    CONSTRAINT chk_inventory_movement_reason
        CHECK (CHAR_LENGTH(BTRIM(reason)) BETWEEN 1 AND 500),
    CONSTRAINT chk_inventory_movement_order_reference
        CHECK (
            (movement_type IN ('ORDER_DEDUCTION', 'ORDER_RESTORATION')
                AND order_id IS NOT NULL)
            OR (movement_type NOT IN ('ORDER_DEDUCTION', 'ORDER_RESTORATION')
                AND order_id IS NULL AND created_by IS NOT NULL)
        )
);

CREATE INDEX IF NOT EXISTS idx_inventory_movement_item_created
    ON public.inventory_stock_movements (inventory_item_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_inventory_movement_created
    ON public.inventory_stock_movements (created_at DESC);

-- One aggregated deduction AND at most one restoration per ingredient/order.
-- The backend must restore exactly the original deducted amount, not the
-- current recipe amount.
CREATE UNIQUE INDEX IF NOT EXISTS uq_inventory_order_movement
    ON public.inventory_stock_movements
        (order_id, inventory_item_id, movement_type)
    WHERE order_id IS NOT NULL
      AND movement_type IN ('ORDER_DEDUCTION', 'ORDER_RESTORATION');

-- =========================================================
-- STOCK TRACKING SWITCHES
-- Safe rollout: no existing product or option starts tracking by default.
-- These flags are mapped and validated by the Java service in the next stages.
-- =========================================================
ALTER TABLE public.products
    ADD COLUMN IF NOT EXISTS inventory_tracking_enabled
        BOOLEAN NOT NULL DEFAULT FALSE;

ALTER TABLE public.customization_options
    ADD COLUMN IF NOT EXISTS inventory_tracking_enabled
        BOOLEAN NOT NULL DEFAULT FALSE;

-- =========================================================
-- BASE PRODUCT RECIPES (products ordered without a size)
-- Quantities are expressed in the referenced inventory item's base unit.
-- =========================================================
CREATE TABLE IF NOT EXISTS public.product_recipe_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id UUID NOT NULL
        REFERENCES public.products(id) ON DELETE CASCADE,
    inventory_item_id UUID NOT NULL
        REFERENCES public.inventory_items(id) ON DELETE RESTRICT,
    quantity_required NUMERIC(14, 3) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT uq_product_recipe_ingredient
        UNIQUE (product_id, inventory_item_id),
    CONSTRAINT chk_product_recipe_quantity
        CHECK (quantity_required > 0 AND quantity_required <> 'NaN'::numeric)
);

CREATE INDEX IF NOT EXISTS idx_product_recipe_inventory_item
    ON public.product_recipe_items (inventory_item_id);

-- =========================================================
-- SIZE RECIPES
-- A selected size has its own complete base recipe. Do not add the
-- product's no-size recipe to the selected size recipe.
-- =========================================================
CREATE TABLE IF NOT EXISTS public.product_size_recipe_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_size_id UUID NOT NULL
        REFERENCES public.product_sizes(id) ON DELETE CASCADE,
    inventory_item_id UUID NOT NULL
        REFERENCES public.inventory_items(id) ON DELETE RESTRICT,
    quantity_required NUMERIC(14, 3) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT uq_product_size_recipe_ingredient
        UNIQUE (product_size_id, inventory_item_id),
    CONSTRAINT chk_product_size_recipe_quantity
        CHECK (quantity_required > 0 AND quantity_required <> 'NaN'::numeric)
);

CREATE INDEX IF NOT EXISTS idx_product_size_recipe_inventory_item
    ON public.product_size_recipe_items (inventory_item_id);

-- =========================================================
-- CUSTOMIZATION OPTION RECIPES
-- Each row adds ingredients for a selected option, per ordered unit.
-- Optional scope: global (both NULL), specific product, or specific size.
-- At most one scope reference may be set. A size already owns a product.
-- Backend selects one whole recipe scope: size > product > global.
-- Ingredients chosen by options (e.g., regular/oat milk) must not also
-- appear in the base recipe, preventing double-counting of substitutions.
-- =========================================================
CREATE TABLE IF NOT EXISTS public.customization_option_recipe_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    customization_option_id UUID NOT NULL
        REFERENCES public.customization_options(id) ON DELETE CASCADE,
    inventory_item_id UUID NOT NULL
        REFERENCES public.inventory_items(id) ON DELETE RESTRICT,
    product_id UUID
        REFERENCES public.products(id) ON DELETE CASCADE,
    product_size_id UUID
        REFERENCES public.product_sizes(id) ON DELETE CASCADE,
    quantity_required NUMERIC(14, 3) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT chk_customization_recipe_quantity
        CHECK (quantity_required > 0 AND quantity_required <> 'NaN'::numeric),
    CONSTRAINT chk_customization_recipe_scope
        CHECK (product_id IS NULL OR product_size_id IS NULL)
);

CREATE UNIQUE INDEX IF NOT EXISTS uq_customization_recipe_global
    ON public.customization_option_recipe_items
        (customization_option_id, inventory_item_id)
    WHERE product_id IS NULL AND product_size_id IS NULL;

CREATE UNIQUE INDEX IF NOT EXISTS uq_customization_recipe_product
    ON public.customization_option_recipe_items
        (customization_option_id, product_id, inventory_item_id)
    WHERE product_id IS NOT NULL AND product_size_id IS NULL;

CREATE UNIQUE INDEX IF NOT EXISTS uq_customization_recipe_size
    ON public.customization_option_recipe_items
        (customization_option_id, product_size_id, inventory_item_id)
    WHERE product_id IS NULL AND product_size_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_customization_recipe_inventory_item
    ON public.customization_option_recipe_items (inventory_item_id);

-- =========================================================
-- DATABASE SECURITY
-- Access goes through the existing authenticated Spring Boot backend.
-- Do not expose ingredient balances, recipe quantities or audit history
-- via direct Supabase anon/authenticated table access.
-- =========================================================
ALTER TABLE public.inventory_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.inventory_stock_movements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_recipe_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_size_recipe_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.customization_option_recipe_items ENABLE ROW LEVEL SECURITY;

REVOKE ALL PRIVILEGES ON TABLE
    public.inventory_items,
    public.inventory_stock_movements,
    public.product_recipe_items,
    public.product_size_recipe_items,
    public.customization_option_recipe_items
FROM anon, authenticated;

COMMIT;
