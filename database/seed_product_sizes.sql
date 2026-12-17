BEGIN;

-- ============================================
-- BREW & BLOOM
-- Product Size Data Seeding
-- ============================================

-- 1. Verify that all six products exist

DO $$
BEGIN
    IF (
        SELECT COUNT(*)
        FROM public.products
        WHERE slug IN (
            'cappuccino',
            'caramel-latte',
            'americano',
            'mocha',
            'iced-latte',
            'iced-mocha'
        )
    ) <> 6 THEN
        RAISE EXCEPTION
            'One or more required products are missing';
    END IF;
END $$;


-- 2. Clear existing default sizes
-- Prevents conflicts with the unique default index

UPDATE public.product_sizes
SET is_default = FALSE
WHERE product_id IN (
    SELECT id
    FROM public.products
    WHERE slug IN (
        'cappuccino',
        'caramel-latte',
        'americano',
        'mocha',
        'iced-latte',
        'iced-mocha'
    )
);


-- 3. Restore existing sizes and insert new sizes

INSERT INTO public.product_sizes (
    id,
    product_id,
    name,
    volume_ml,
    price,
    is_default,
    is_available,
    display_order
)
SELECT
    gen_random_uuid(),
    p.id,
    s.size_name,
    s.volume_ml,
    s.price,
    FALSE,
    TRUE,
    s.display_order
FROM (
    VALUES

    -- Cappuccino
    ('cappuccino', 'Small', 200, 650.00, 1),
    ('cappuccino', 'Medium', 300, 750.00, 2),
    ('cappuccino', 'Large', 450, 950.00, 3),

    -- Caramel Latte
    ('caramel-latte', 'Small', 200, 750.00, 1),
    ('caramel-latte', 'Medium', 300, 850.00, 2),
    ('caramel-latte', 'Large', 450, 1050.00, 3),

    -- Americano
    ('americano', 'Small', 200, 500.00, 1),
    ('americano', 'Medium', 300, 600.00, 2),
    ('americano', 'Large', 450, 800.00, 3),

    -- Mocha
    ('mocha', 'Small', 200, 800.00, 1),
    ('mocha', 'Medium', 300, 900.00, 2),
    ('mocha', 'Large', 450, 1100.00, 3),

    -- Iced Latte
    ('iced-latte', 'Small', 200, 750.00, 1),
    ('iced-latte', 'Medium', 300, 850.00, 2),
    ('iced-latte', 'Large', 450, 1050.00, 3),

    -- Iced Mocha
    ('iced-mocha', 'Small', 200, 850.00, 1),
    ('iced-mocha', 'Medium', 300, 950.00, 2),
    ('iced-mocha', 'Large', 450, 1150.00, 3)

) AS s (
    product_slug,
    size_name,
    volume_ml,
    price,
    display_order
)
JOIN public.products p
    ON p.slug = s.product_slug

ON CONFLICT (product_id, name)
DO UPDATE SET
    volume_ml = EXCLUDED.volume_ml,
    price = EXCLUDED.price,
    is_default = FALSE,
    is_available = TRUE,
    display_order = EXCLUDED.display_order;


-- 4. Set Medium as the default size

UPDATE public.product_sizes
SET is_default = TRUE
WHERE name = 'Medium'
AND product_id IN (
    SELECT id
    FROM public.products
    WHERE slug IN (
        'cappuccino',
        'caramel-latte',
        'americano',
        'mocha',
        'iced-latte',
        'iced-mocha'
    )
);


-- 5. Validate the final configuration

DO $$
BEGIN
    IF EXISTS (
        SELECT p.id
        FROM public.products p
        LEFT JOIN public.product_sizes ps
            ON ps.product_id = p.id
        WHERE p.slug IN (
            'cappuccino',
            'caramel-latte',
            'americano',
            'mocha',
            'iced-latte',
            'iced-mocha'
        )
        GROUP BY p.id
        HAVING COUNT(ps.id) <> 3
            OR COUNT(ps.id) FILTER (
                WHERE ps.is_default = TRUE
            ) <> 1
            OR COUNT(ps.id) FILTER (
                WHERE ps.is_available = TRUE
            ) <> 3
    ) THEN
        RAISE EXCEPTION
            'Invalid product size configuration';
    END IF;
END $$;

COMMIT;