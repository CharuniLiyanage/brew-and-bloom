BEGIN;

-- One open session per table

CREATE UNIQUE INDEX IF NOT EXISTS
    uq_table_sessions_open_table
ON public.table_sessions (table_id)
WHERE status IN ('ACTIVE', 'BILL_REQUESTED');

-- One open session per device

CREATE UNIQUE INDEX IF NOT EXISTS
    uq_table_sessions_open_device
ON public.table_sessions (device_id)
WHERE status IN ('ACTIVE', 'BILL_REQUESTED');

-- Unique session number

CREATE UNIQUE INDEX IF NOT EXISTS
    uq_table_sessions_number
ON public.table_sessions (session_number);

-- Valid session status

ALTER TABLE public.table_sessions
DROP CONSTRAINT IF EXISTS chk_table_session_status;

ALTER TABLE public.table_sessions
ADD CONSTRAINT chk_table_session_status
CHECK (
    status IN (
        'ACTIVE',
        'BILL_REQUESTED',
        'CLOSED',
        'CANCELLED'
    )
);

-- Valid guest count

ALTER TABLE public.table_sessions
DROP CONSTRAINT IF EXISTS chk_table_session_guests;

ALTER TABLE public.table_sessions
ADD CONSTRAINT chk_table_session_guests
CHECK (guest_count BETWEEN 1 AND 20);

-- Open and ended session consistency

ALTER TABLE public.table_sessions
DROP CONSTRAINT IF EXISTS chk_table_session_end_status;

ALTER TABLE public.table_sessions
ADD CONSTRAINT chk_table_session_end_status
CHECK (
    (
        status IN ('ACTIVE', 'BILL_REQUESTED')
        AND ended_at IS NULL
    )
    OR
    (
        status IN ('CLOSED', 'CANCELLED')
        AND ended_at IS NOT NULL
    )
);

-- Valid ending timestamp

ALTER TABLE public.table_sessions
DROP CONSTRAINT IF EXISTS chk_table_session_end_time;

ALTER TABLE public.table_sessions
ADD CONSTRAINT chk_table_session_end_time
CHECK (
    ended_at IS NULL
    OR ended_at >= started_at
);

-- Ensure device belongs to the same table

CREATE UNIQUE INDEX IF NOT EXISTS
    uq_table_devices_id_table
ON public.table_devices (id, table_id);

ALTER TABLE public.table_sessions
DROP CONSTRAINT IF EXISTS fk_session_device_table;

ALTER TABLE public.table_sessions
ADD CONSTRAINT fk_session_device_table
FOREIGN KEY (device_id, table_id)
REFERENCES public.table_devices (id, table_id);

-- Database security

ALTER TABLE public.table_sessions
ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON public.table_sessions
FROM anon, authenticated;

COMMIT;