BEGIN;

-- ============================================
-- BREW & BLOOM
-- Product Customization Assignment Data Seeding
-- ============================================

-- 1. Verify required products and groups

DO $$
BEGIN
    IF (
        SELECT COUNT(*)
        FROM public.products
        WHERE is_active = TRUE
        AND slug IN (
            'double-espresso',
            'americano',
            'cappuccino',
            'caramel-latte',
            'mocha',
            'iced-latte',
            'iced-mocha',
            'cold-brew'
        )
    ) <> 8 THEN
        RAISE EXCEPTION
            'Required coffee products are missing or inactive';
    END IF;

    IF (
        SELECT COUNT(*)
        FROM public.customization_groups
        WHERE is_active = TRUE
        AND slug IN (
            'milk-type',
            'sugar-level',
            'extras'
        )
    ) <> 3 THEN
        RAISE EXCEPTION
            'Required customization groups are missing or inactive';
    END IF;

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
            cg.min_selections,
            cg.max_selections
        HAVING COUNT(co.id) FILTER (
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


-- 2. Restore existing assignment
--    and insert remaining assignments

INSERT INTO public.product_customization_groups (
    id,
    product_id,
    group_id,
    display_order,
    is_active
)
SELECT
    gen_random_uuid(),
    p.id,
    cg.id,
    a.display_order,
    TRUE
FROM (
    VALUES

    -- Double Espresso
    ('double-espresso', 'sugar-level', 1),
    ('double-espresso', 'extras', 2),

    -- Americano
    ('americano', 'sugar-level', 1),
    ('americano', 'extras', 2),

    -- Cappuccino
    ('cappuccino', 'milk-type', 1),
    ('cappuccino', 'sugar-level', 2),
    ('cappuccino', 'extras', 3),

    -- Caramel Latte
    ('caramel-latte', 'milk-type', 1),
    ('caramel-latte', 'sugar-level', 2),
    ('caramel-latte', 'extras', 3),

    -- Mocha
    ('mocha', 'milk-type', 1),
    ('mocha', 'sugar-level', 2),
    ('mocha', 'extras', 3),

    -- Iced Latte
    ('iced-latte', 'milk-type', 1),
    ('iced-latte', 'sugar-level', 2),
    ('iced-latte', 'extras', 3),

    -- Iced Mocha
    ('iced-mocha', 'milk-type', 1),
    ('iced-mocha', 'sugar-level', 2),
    ('iced-mocha', 'extras', 3),

    -- Cold Brew
    ('cold-brew', 'sugar-level', 1),
    ('cold-brew', 'extras', 2)

) AS a (
    product_slug,
    group_slug,
    display_order
)
JOIN public.products p
    ON p.slug = a.product_slug
JOIN public.customization_groups cg
    ON cg.slug = a.group_slug

ON CONFLICT (product_id, group_id)
DO UPDATE SET
    display_order = EXCLUDED.display_order,
    is_active = TRUE;


-- 3. Validate final assignment counts

DO $$
BEGIN
    IF EXISTS (
        SELECT p.id
        FROM public.products p
        LEFT JOIN public.product_customization_groups pcg
            ON pcg.product_id = p.id
        WHERE p.slug IN (
            'double-espresso',
            'americano',
            'cappuccino',
            'caramel-latte',
            'mocha',
            'iced-latte',
            'iced-mocha',
            'cold-brew'
        )
        GROUP BY p.id, p.slug
        HAVING COUNT(pcg.id) <>
            CASE
                WHEN p.slug IN (
                    'double-espresso',
                    'americano',
                    'cold-brew'
                ) THEN 2
                ELSE 3
            END

        OR COUNT(pcg.id) FILTER (
            WHERE pcg.is_active = TRUE
        ) <> COUNT(pcg.id)
    ) THEN
        RAISE EXCEPTION
            'Invalid product customization assignment configuration';
    END IF;

    IF (
        SELECT COUNT(*)
        FROM public.product_customization_groups
    ) <> 21 THEN
        RAISE EXCEPTION
            'Expected exactly 21 product customization assignments';
    END IF;
END $$;

COMMIT;