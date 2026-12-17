BEGIN;

-- ==========================================
-- 1. CATEGORY CONSTRAINTS
-- ==========================================

CREATE UNIQUE INDEX IF NOT EXISTS uk_categories_name_ci
ON public.categories (LOWER(name));

ALTER TABLE public.categories
ADD CONSTRAINT chk_categories_display_order
CHECK (display_order >= 0);


-- ==========================================
-- 2. PRODUCT CONSTRAINTS
-- ==========================================

CREATE UNIQUE INDEX IF NOT EXISTS uk_products_category_name_ci
ON public.products (category_id, LOWER(name));

ALTER TABLE public.products
ADD CONSTRAINT chk_products_base_price
CHECK (base_price >= 0);


-- ==========================================
-- 3. PRODUCT SIZE CONSTRAINTS
-- ==========================================

CREATE UNIQUE INDEX IF NOT EXISTS uk_product_sizes_name_ci
ON public.product_sizes (product_id, LOWER(name));

CREATE UNIQUE INDEX IF NOT EXISTS uk_product_sizes_single_default
ON public.product_sizes (product_id)
WHERE is_default = TRUE;

ALTER TABLE public.product_sizes
ADD CONSTRAINT chk_product_sizes_price
CHECK (price >= 0);

ALTER TABLE public.product_sizes
ADD CONSTRAINT chk_product_sizes_volume
CHECK (volume_ml IS NULL OR volume_ml > 0);

ALTER TABLE public.product_sizes
ADD CONSTRAINT chk_product_sizes_display_order
CHECK (display_order >= 0);


-- ==========================================
-- 4. CUSTOMIZATION GROUP CONSTRAINTS
-- ==========================================

CREATE UNIQUE INDEX IF NOT EXISTS uk_customization_groups_name_ci
ON public.customization_groups (LOWER(name));

ALTER TABLE public.customization_groups
ADD CONSTRAINT chk_customization_groups_min
CHECK (min_selections >= 0);

ALTER TABLE public.customization_groups
ADD CONSTRAINT chk_customization_groups_max
CHECK (max_selections >= 1);

ALTER TABLE public.customization_groups
ADD CONSTRAINT chk_customization_groups_range
CHECK (max_selections >= min_selections);

ALTER TABLE public.customization_groups
ADD CONSTRAINT chk_customization_groups_display_order
CHECK (display_order >= 0);


-- ==========================================
-- 5. CUSTOMIZATION OPTION CONSTRAINTS
-- ==========================================

CREATE UNIQUE INDEX IF NOT EXISTS uk_customization_options_name_ci
ON public.customization_options (group_id, LOWER(name));

ALTER TABLE public.customization_options
ADD CONSTRAINT chk_customization_options_price
CHECK (additional_price >= 0);

ALTER TABLE public.customization_options
ADD CONSTRAINT chk_customization_options_display_order
CHECK (display_order >= 0);


-- ==========================================
-- 6. PRODUCT CUSTOMIZATION GROUP CONSTRAINTS
-- ==========================================

ALTER TABLE public.product_customization_groups
ADD CONSTRAINT chk_pcg_display_order
CHECK (display_order >= 0);

COMMIT;