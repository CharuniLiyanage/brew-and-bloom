BEGIN;

INSERT INTO public.cafe_tables (
    id,
    table_number,
    name,
    seating_capacity,
    location,
    operational_status,
    is_active,
    created_at,
    updated_at
)
VALUES
    (
        gen_random_uuid(),
        '01', 'Table 01', 2, 'INDOOR',
        'OPERATIONAL', TRUE, NOW(), NOW()
    ),
    (
        gen_random_uuid(),
        '02', 'Table 02', 2, 'INDOOR',
        'OPERATIONAL', TRUE, NOW(), NOW()
    ),
    (
        gen_random_uuid(),
        '03', 'Table 03', 4, 'INDOOR',
        'OPERATIONAL', TRUE, NOW(), NOW()
    ),
    (
        gen_random_uuid(),
        '04', 'Table 04', 4, 'INDOOR',
        'OPERATIONAL', TRUE, NOW(), NOW()
    ),
    (
        gen_random_uuid(),
        '05', 'Table 05', 2, 'WINDOW_SIDE',
        'OPERATIONAL', TRUE, NOW(), NOW()
    ),
    (
        gen_random_uuid(),
        '06', 'Table 06', 2, 'WINDOW_SIDE',
        'OPERATIONAL', TRUE, NOW(), NOW()
    ),
    (
        gen_random_uuid(),
        '07', 'Table 07', 4, 'OUTDOOR',
        'OPERATIONAL', TRUE, NOW(), NOW()
    ),
    (
        gen_random_uuid(),
        '08', 'Table 08', 4, 'OUTDOOR',
        'OPERATIONAL', TRUE, NOW(), NOW()
    ),
    (
        gen_random_uuid(),
        '09', 'Table 09', 2, 'PRIVATE_AREA',
        'OPERATIONAL', TRUE, NOW(), NOW()
    ),
    (
        gen_random_uuid(),
        '10', 'Table 10', 4, 'PRIVATE_AREA',
        'OPERATIONAL', TRUE, NOW(), NOW()
    )
ON CONFLICT (table_number) DO NOTHING;

COMMIT;

SELECT
    table_number,
    name,
    seating_capacity,
    location,
    operational_status,
    is_active
FROM public.cafe_tables
ORDER BY table_number;

SELECT
    COUNT(*) AS total_tables,
    SUM(seating_capacity) FILTER (
        WHERE is_active = TRUE
    ) AS active_seating_capacity
FROM public.cafe_tables;