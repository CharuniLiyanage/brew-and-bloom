BEGIN;

-- ============================================
-- BREW & BLOOM
-- Customization Group Data Seeding
-- ============================================

-- 1. Verify existing Milk Type group

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1
        FROM public.customization_groups
        WHERE slug = 'milk-type'
    ) THEN
        RAISE EXCEPTION
            'Milk Type customization group is missing';
    END IF;
END $$;


-- 2. Insert remaining customization groups

INSERT INTO public.customization_groups (
    id,
    name,
    slug,
    description,
    min_selections,
    max_selections,
    display_order,
    is_active,
    created_at,
    updated_at
)
VALUES
(
    gen_random_uuid(),
    'Sugar Level',
    'sugar-level',
    'Choose your preferred level of sweetness.',
    1,
    1,
    2,
    TRUE,
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP
),
(
    gen_random_uuid(),
    'Extras',
    'extras',
    'Enhance your coffee with your favorite extras.',
    0,
    3,
    3,
    TRUE,
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP
)
ON CONFLICT (slug)
DO UPDATE SET
    name = EXCLUDED.name,
    description = EXCLUDED.description,
    min_selections = EXCLUDED.min_selections,
    max_selections = EXCLUDED.max_selections,
    display_order = EXCLUDED.display_order,
    is_active = EXCLUDED.is_active,
    updated_at = CURRENT_TIMESTAMP;


-- 3. Verify final group configuration

DO $$
BEGIN
    IF (
        SELECT COUNT(*)
        FROM public.customization_groups
        WHERE is_active = TRUE
        AND (
            (
                slug = 'milk-type'
                AND min_selections = 1
                AND max_selections = 1
                AND display_order = 1
            )
            OR
            (
                slug = 'sugar-level'
                AND min_selections = 1
                AND max_selections = 1
                AND display_order = 2
            )
            OR
            (
                slug = 'extras'
                AND min_selections = 0
                AND max_selections = 3
                AND display_order = 3
            )
        )
    ) <> 3 THEN
        RAISE EXCEPTION
            'Invalid customization group configuration';
    END IF;
END $$;

COMMIT;