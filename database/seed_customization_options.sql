BEGIN;

-- ============================================
-- BREW & BLOOM
-- Customization Option Data Seeding
-- ============================================

-- 1. Verify required customization groups

DO $$
BEGIN
    IF (
        SELECT COUNT(*)
        FROM public.customization_groups
        WHERE is_active = TRUE
        AND (
            (slug = 'milk-type'
                AND min_selections = 1
                AND max_selections = 1)
            OR
            (slug = 'sugar-level'
                AND min_selections = 1
                AND max_selections = 1)
            OR
            (slug = 'extras'
                AND min_selections = 0
                AND max_selections = 3)
        )
    ) <> 3 THEN
        RAISE EXCEPTION
            'Required customization groups are missing or invalid';
    END IF;

    IF NOT EXISTS (
        SELECT 1
        FROM public.customization_options co
        JOIN public.customization_groups cg
            ON co.group_id = cg.id
        WHERE cg.slug = 'milk-type'
        AND co.name = 'Whole Milk'
        AND co.is_active = TRUE
        AND co.is_available = TRUE
        AND co.is_default = TRUE
    ) THEN
        RAISE EXCEPTION
            'Existing Whole Milk option is missing or invalid';
    END IF;
END $$;


-- 2. Insert remaining 13 customization options

INSERT INTO public.customization_options (
    id,
    group_id,
    name,
    description,
    additional_price,
    image_url,
    is_default,
    is_available,
    is_active,
    display_order,
    created_at,
    updated_at
)
SELECT
    gen_random_uuid(),
    cg.id,
    o.option_name,
    o.description,
    o.additional_price,
    NULL,
    o.is_default,
    TRUE,
    TRUE,
    o.display_order,
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP
FROM (
    VALUES

    -- ========================================
    -- MILK TYPE
    -- ========================================

    (
        'milk-type',
        'Low-Fat Milk',
        'A lighter dairy milk option.',
        0.00,
        FALSE,
        2
    ),
    (
        'milk-type',
        'Oat Milk',
        'Smooth and creamy plant-based oat milk.',
        150.00,
        FALSE,
        3
    ),
    (
        'milk-type',
        'Almond Milk',
        'Light plant-based milk with a nutty flavor.',
        150.00,
        FALSE,
        4
    ),
    (
        'milk-type',
        'Soy Milk',
        'A creamy plant-based soy milk alternative.',
        100.00,
        FALSE,
        5
    ),

    -- ========================================
    -- SUGAR LEVEL
    -- ========================================

    (
        'sugar-level',
        'No Sugar',
        'Enjoy your drink without added sugar.',
        0.00,
        FALSE,
        1
    ),
    (
        'sugar-level',
        'Less Sugar',
        'A lightly sweetened drink.',
        0.00,
        FALSE,
        2
    ),
    (
        'sugar-level',
        'Regular Sugar',
        'Our standard level of sweetness.',
        0.00,
        TRUE,
        3
    ),
    (
        'sugar-level',
        'Extra Sugar',
        'A sweeter version of your favorite drink.',
        0.00,
        FALSE,
        4
    ),

    -- ========================================
    -- EXTRAS
    -- ========================================

    (
        'extras',
        'Extra Espresso Shot',
        'An additional shot of freshly brewed espresso.',
        200.00,
        FALSE,
        1
    ),
    (
        'extras',
        'Vanilla Syrup',
        'A touch of sweet vanilla flavor.',
        100.00,
        FALSE,
        2
    ),
    (
        'extras',
        'Caramel Syrup',
        'Rich and smooth caramel flavor.',
        100.00,
        FALSE,
        3
    ),
    (
        'extras',
        'Hazelnut Syrup',
        'A warm and nutty hazelnut flavor.',
        150.00,
        FALSE,
        4
    ),
    (
        'extras',
        'Whipped Cream',
        'A soft and creamy whipped topping.',
        150.00,
        FALSE,
        5
    )

) AS o (
    group_slug,
    option_name,
    description,
    additional_price,
    is_default,
    display_order
)
JOIN public.customization_groups cg
    ON cg.slug = o.group_slug

ON CONFLICT (group_id, name)
DO UPDATE SET
    description = EXCLUDED.description,
    additional_price = EXCLUDED.additional_price,
    is_default = EXCLUDED.is_default,
    is_available = TRUE,
    is_active = TRUE,
    display_order = EXCLUDED.display_order,
    updated_at = CURRENT_TIMESTAMP;


-- 3. Verify final option counts and business rules

DO $$
BEGIN
    IF EXISTS (
        SELECT cg.id
        FROM public.customization_groups cg
        LEFT JOIN public.customization_options co
            ON co.group_id = cg.id
        WHERE cg.slug IN (
            'milk-type',
            'sugar-level',
            'extras'
        )
        GROUP BY
            cg.id,
            cg.slug,
            cg.min_selections,
            cg.max_selections
        HAVING
            COUNT(co.id) <>
                CASE
                    WHEN cg.slug = 'milk-type' THEN 5
                    WHEN cg.slug = 'sugar-level' THEN 4
                    WHEN cg.slug = 'extras' THEN 5
                END

            OR COUNT(co.id) FILTER (
                WHERE co.is_active = TRUE
                AND co.is_available = TRUE
            ) <> COUNT(co.id)

            OR COUNT(co.id) FILTER (
                WHERE co.is_default = TRUE
            ) <>
                CASE
                    WHEN cg.slug = 'extras' THEN 0
                    ELSE 1
                END

            OR COUNT(co.id) FILTER (
                WHERE co.is_active = TRUE
                AND co.is_available = TRUE
            ) < cg.min_selections

            OR COUNT(co.id) FILTER (
                WHERE co.is_default = TRUE
                AND co.is_active = TRUE
                AND co.is_available = TRUE
            ) > cg.max_selections
    ) THEN
        RAISE EXCEPTION
            'Invalid customization option configuration';
    END IF;
END $$;

COMMIT;