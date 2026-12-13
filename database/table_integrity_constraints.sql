BEGIN;

-- Case-insensitive unique table number

CREATE UNIQUE INDEX IF NOT EXISTS
    uq_cafe_tables_number_ci
ON public.cafe_tables (
    UPPER(table_number)
);

-- Table management validation

ALTER TABLE public.cafe_tables

    DROP CONSTRAINT IF EXISTS
        chk_cafe_tables_capacity,

    DROP CONSTRAINT IF EXISTS
        chk_cafe_tables_number,

    DROP CONSTRAINT IF EXISTS
        chk_cafe_tables_name,

    DROP CONSTRAINT IF EXISTS
        chk_cafe_tables_location,

    DROP CONSTRAINT IF EXISTS
        chk_cafe_tables_operational_status;

ALTER TABLE public.cafe_tables

    ADD CONSTRAINT chk_cafe_tables_capacity
        CHECK (seating_capacity BETWEEN 1 AND 20),

    ADD CONSTRAINT chk_cafe_tables_number
        CHECK (
            table_number ~ '^[A-Z0-9]+(-[A-Z0-9]+)*$'
        ),

    ADD CONSTRAINT chk_cafe_tables_name
        CHECK (
            CHAR_LENGTH(TRIM(name)) BETWEEN 1 AND 100
        ),

    ADD CONSTRAINT chk_cafe_tables_location
        CHECK (
            location IN (
                'INDOOR',
                'OUTDOOR',
                'WINDOW_SIDE',
                'PRIVATE_AREA'
            )
        ),

    ADD CONSTRAINT chk_cafe_tables_operational_status
        CHECK (
            operational_status IN (
                'OPERATIONAL',
                'MAINTENANCE'
            )
        );

-- Only one active device per table

CREATE UNIQUE INDEX IF NOT EXISTS
    uq_table_devices_active_table
ON public.table_devices (table_id)
WHERE status = 'ACTIVE';

-- Only one open session per table

CREATE UNIQUE INDEX IF NOT EXISTS
    uq_table_sessions_open_table
ON public.table_sessions (table_id)
WHERE status IN ('ACTIVE', 'BILL_REQUESTED');

-- Restrict direct public access

ALTER TABLE public.cafe_tables
ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.table_devices
ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.device_pairing_codes
ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.table_sessions
ENABLE ROW LEVEL SECURITY;

REVOKE ALL PRIVILEGES ON TABLE
    public.cafe_tables,
    public.table_devices,
    public.device_pairing_codes,
    public.table_sessions
FROM anon, authenticated;

COMMIT;