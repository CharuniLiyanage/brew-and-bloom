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
SELECT
    gen_random_uuid(),
    t.table_number,
    t.name,
    t.seating_capacity,
    t.location,
    'OPERATIONAL',
    TRUE,
    NOW(),
    NOW()
FROM (
    VALUES

    -- Indoor Area
    ('IN-01', 'Solo Coffee Corner', 1, 'INDOOR'),
    ('IN-02', 'Cozy Duo', 2, 'INDOOR'),
    ('IN-03', 'Coffee Circle', 4, 'INDOOR'),
    ('IN-04', 'Family Table', 6, 'INDOOR'),

    -- Outdoor Area
    ('OUT-01', 'Garden Duo', 2, 'OUTDOOR'),
    ('OUT-02', 'Garden Lounge', 4, 'OUTDOOR'),
    ('OUT-03', 'Bloom Terrace', 6, 'OUTDOOR'),
    ('OUT-04', 'Garden Gathering', 8, 'OUTDOOR'),

    -- Window Side
    ('WIN-01', 'Morning Sunshine', 1, 'WINDOW_SIDE'),
    ('WIN-02', 'Quiet Corner', 1, 'WINDOW_SIDE'),
    ('WIN-03', 'Sunset Duo', 2, 'WINDOW_SIDE'),
    ('WIN-04', 'Window Retreat', 2, 'WINDOW_SIDE'),

    -- Private Area
    ('PR-01', 'Private Lounge', 4, 'PRIVATE_AREA'),
    ('PR-02', 'Mocha Suite', 6, 'PRIVATE_AREA'),
    ('PR-03', 'Bloom Celebration', 8, 'PRIVATE_AREA'),
    ('PR-04', 'Espresso Meeting', 8, 'PRIVATE_AREA')

) AS t (
    table_number,
    name,
    seating_capacity,
    location
)
ON CONFLICT DO NOTHING;

COMMIT;

-- Verify all tables
SELECT
    table_number,
    name,
    seating_capacity,
    location,
    operational_status,
    is_active
FROM public.cafe_tables
ORDER BY location, table_number;

-- Summary by location
SELECT
    location,
    COUNT(*) AS total_tables,
    SUM(seating_capacity) AS total_seats
FROM public.cafe_tables
WHERE is_active = TRUE
GROUP BY location
ORDER BY location;

-- Overall summary
SELECT
    COUNT(*) AS total_tables,
    COUNT(*) FILTER (
        WHERE is_active = TRUE
    ) AS active_tables,
    SUM(seating_capacity) FILTER (
        WHERE is_active = TRUE
    ) AS total_active_seats
FROM public.cafe_tables;