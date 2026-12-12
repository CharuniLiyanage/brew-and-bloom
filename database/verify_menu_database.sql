--Verification 01 – All table record counts

SELECT
    table_name,
    total_records,
    expected_records,
    CASE
        WHEN total_records = expected_records
        THEN 'PASS'
        ELSE 'CHECK'
    END AS verification_status
FROM (
    SELECT
        'categories' AS table_name,
        COUNT(*) AS total_records,
        4 AS expected_records
    FROM public.categories

    UNION ALL

    SELECT
        'products',
        COUNT(*),
        14
    FROM public.products

    UNION ALL

    SELECT
        'product_sizes',
        COUNT(*),
        18
    FROM public.product_sizes

    UNION ALL

    SELECT
        'customization_groups',
        COUNT(*),
        3
    FROM public.customization_groups

    UNION ALL

    SELECT
        'customization_options',
        COUNT(*),
        14
    FROM public.customization_options

    UNION ALL

    SELECT
        'product_customization_groups',
        COUNT(*),
        21
    FROM public.product_customization_groups
) AS verification;


--Verification 02 – Active and available records

SELECT
    'Active categories' AS verification,
    COUNT(*) AS actual,
    4 AS expected
FROM public.categories
WHERE is_active = TRUE

UNION ALL

SELECT
    'Active products',
    COUNT(*),
    14
FROM public.products
WHERE is_active = TRUE

UNION ALL

SELECT
    'Available products',
    COUNT(*),
    14
FROM public.products
WHERE is_available = TRUE

UNION ALL

SELECT
    'Featured products',
    COUNT(*),
    4
FROM public.products
WHERE is_featured = TRUE

UNION ALL

SELECT
    'Available product sizes',
    COUNT(*),
    18
FROM public.product_sizes
WHERE is_available = TRUE

UNION ALL

SELECT
    'Default product sizes',
    COUNT(*),
    6
FROM public.product_sizes
WHERE is_default = TRUE

UNION ALL

SELECT
    'Active customization groups',
    COUNT(*),
    3
FROM public.customization_groups
WHERE is_active = TRUE

UNION ALL

SELECT
    'Selectable customization options',
    COUNT(*),
    14
FROM public.customization_options
WHERE is_active = TRUE
AND is_available = TRUE

UNION ALL

SELECT
    'Default customization options',
    COUNT(*),
    2
FROM public.customization_options
WHERE is_default = TRUE

UNION ALL

SELECT
    'Active customization assignments',
    COUNT(*),
    21
FROM public.product_customization_groups
WHERE is_active = TRUE

UNION ALL

SELECT
    'Products with active customization groups',
    COUNT(DISTINCT pcg.product_id),
    8
FROM public.product_customization_groups pcg
JOIN public.customization_groups cg
    ON cg.id = pcg.group_id
JOIN public.products p
    ON p.id = pcg.product_id
JOIN public.categories c
    ON c.id = p.category_id
WHERE pcg.is_active = TRUE
AND cg.is_active = TRUE
AND p.is_active = TRUE
AND p.is_available = TRUE
AND c.is_active = TRUE;


--Verification 03 – Database relationships

SELECT
    'Products without valid category' AS verification,
    COUNT(*) AS invalid_records
FROM public.products p
LEFT JOIN public.categories c
    ON c.id = p.category_id
WHERE c.id IS NULL

UNION ALL

SELECT
    'Sizes without valid product',
    COUNT(*)
FROM public.product_sizes ps
LEFT JOIN public.products p
    ON p.id = ps.product_id
WHERE p.id IS NULL

UNION ALL

SELECT
    'Options without valid group',
    COUNT(*)
FROM public.customization_options co
LEFT JOIN public.customization_groups cg
    ON cg.id = co.group_id
WHERE cg.id IS NULL

UNION ALL

SELECT
    'Assignments without valid product',
    COUNT(*)
FROM public.product_customization_groups pcg
LEFT JOIN public.products p
    ON p.id = pcg.product_id
WHERE p.id IS NULL

UNION ALL

SELECT
    'Assignments without valid group',
    COUNT(*)
FROM public.product_customization_groups pcg
LEFT JOIN public.customization_groups cg
    ON cg.id = pcg.group_id
WHERE cg.id IS NULL;



--Verification 04 – Business rule integrity

SELECT
    'Negative product prices' AS verification,
    COUNT(*) AS invalid_records
FROM public.products
WHERE base_price < 0

UNION ALL

SELECT
    'Negative size prices',
    COUNT(*)
FROM public.product_sizes
WHERE price < 0

UNION ALL

SELECT
    'Negative customization prices',
    COUNT(*)
FROM public.customization_options
WHERE additional_price < 0

UNION ALL

SELECT
    'Invalid selection ranges',
    COUNT(*)
FROM public.customization_groups
WHERE min_selections < 0
OR max_selections < 1
OR min_selections > max_selections

UNION ALL

SELECT
    'Products with multiple default sizes',
    COUNT(*)
FROM (
    SELECT product_id
    FROM public.product_sizes
    WHERE is_default = TRUE
    GROUP BY product_id
    HAVING COUNT(*) > 1
) AS invalid_sizes

UNION ALL

SELECT
    'Unavailable default sizes',
    COUNT(*)
FROM public.product_sizes
WHERE is_default = TRUE
AND is_available = FALSE

UNION ALL

SELECT
    'Inactive or unavailable default options',
    COUNT(*)
FROM public.customization_options
WHERE is_default = TRUE
AND (
    is_active = FALSE
    OR is_available = FALSE
)

UNION ALL

SELECT
    'Groups exceeding default selection limit',
    COUNT(*)
FROM (
    SELECT cg.id
    FROM public.customization_groups cg
    LEFT JOIN public.customization_options co
        ON co.group_id = cg.id
    GROUP BY cg.id, cg.max_selections
    HAVING COUNT(co.id) FILTER (
        WHERE co.is_default = TRUE
        AND co.is_active = TRUE
        AND co.is_available = TRUE
    ) > cg.max_selections
) AS invalid_defaults

UNION ALL

SELECT
    'Active groups with insufficient options',
    COUNT(*)
FROM (
    SELECT cg.id
    FROM public.customization_groups cg
    LEFT JOIN public.customization_options co
        ON co.group_id = cg.id
    WHERE cg.is_active = TRUE
    GROUP BY cg.id, cg.min_selections
    HAVING COUNT(co.id) FILTER (
        WHERE co.is_active = TRUE
        AND co.is_available = TRUE
    ) < cg.min_selections
) AS invalid_groups;


--Verification 05 – Row Level Security

SELECT
    schemaname,
    tablename,
    rowsecurity AS rls_enabled
FROM pg_tables
WHERE schemaname = 'public'
AND tablename IN (
    'users',
    'categories',
    'products',
    'product_sizes',
    'customization_groups',
    'customization_options',
    'product_customization_groups'
)
ORDER BY tablename;


--Verification 06 – Database constraints and indexes

SELECT
    tc.table_name,
    tc.constraint_name,
    tc.constraint_type
FROM information_schema.table_constraints tc
WHERE tc.table_schema = 'public'
AND tc.table_name IN (
    'categories',
    'products',
    'product_sizes',
    'customization_groups',
    'customization_options',
    'product_customization_groups'
)
ORDER BY
    tc.table_name,
    tc.constraint_type,
    tc.constraint_name;