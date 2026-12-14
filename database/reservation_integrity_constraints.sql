BEGIN;

-- ==========================================
-- RESERVATION STATUS VALIDATION
-- ==========================================

ALTER TABLE public.reservations
DROP CONSTRAINT IF EXISTS chk_reservation_status;

ALTER TABLE public.reservations
ADD CONSTRAINT chk_reservation_status
CHECK (
    status IN (
        'PENDING',
        'CONFIRMED',
        'CHECKED_IN',
        'COMPLETED',
        'CANCELLED',
        'REJECTED',
        'NO_SHOW',
        'EXPIRED'
    )
);

-- ==========================================
-- GUEST COUNT VALIDATION
-- ==========================================

ALTER TABLE public.reservations
DROP CONSTRAINT IF EXISTS chk_reservation_guests;

ALTER TABLE public.reservations
ADD CONSTRAINT chk_reservation_guests
CHECK (guest_count BETWEEN 1 AND 20);

-- ==========================================
-- RESERVATION TIME VALIDATION
-- ==========================================

ALTER TABLE public.reservations
DROP CONSTRAINT IF EXISTS chk_reservation_time;

ALTER TABLE public.reservations
ADD CONSTRAINT chk_reservation_time
CHECK (end_at > start_at);

-- ==========================================
-- CUSTOMER DETAILS VALIDATION
-- ==========================================

ALTER TABLE public.reservations
DROP CONSTRAINT IF EXISTS chk_reservation_customer_name;

ALTER TABLE public.reservations
ADD CONSTRAINT chk_reservation_customer_name
CHECK (
    CHAR_LENGTH(TRIM(customer_name))
    BETWEEN 1 AND 150
);

ALTER TABLE public.reservations
DROP CONSTRAINT IF EXISTS chk_reservation_customer_email;

ALTER TABLE public.reservations
ADD CONSTRAINT chk_reservation_customer_email
CHECK (
    CHAR_LENGTH(TRIM(customer_email))
    BETWEEN 3 AND 255
);

ALTER TABLE public.reservations
DROP CONSTRAINT IF EXISTS chk_reservation_customer_phone;

ALTER TABLE public.reservations
ADD CONSTRAINT chk_reservation_customer_phone
CHECK (
    CHAR_LENGTH(TRIM(customer_phone))
    BETWEEN 7 AND 20
);

-- ==========================================
-- SECURE TOKEN HASH VALIDATION
-- ==========================================

ALTER TABLE public.reservations
DROP CONSTRAINT IF EXISTS chk_reservation_token_hash;

ALTER TABLE public.reservations
ADD CONSTRAINT chk_reservation_token_hash
CHECK (
    access_token_hash ~ '^[a-f0-9]{64}$'
);

-- ==========================================
-- CHECK-IN CONSISTENCY
-- ==========================================

ALTER TABLE public.reservations
DROP CONSTRAINT IF EXISTS chk_reservation_check_in;

ALTER TABLE public.reservations
ADD CONSTRAINT chk_reservation_check_in
CHECK (
    status NOT IN ('CHECKED_IN', 'COMPLETED')
    OR (
        checked_in_at IS NOT NULL
        AND checked_in_by IS NOT NULL
        AND table_session_id IS NOT NULL
    )
);

-- ==========================================
-- COMPLETION CONSISTENCY
-- ==========================================

ALTER TABLE public.reservations
DROP CONSTRAINT IF EXISTS chk_reservation_completion;

ALTER TABLE public.reservations
ADD CONSTRAINT chk_reservation_completion
CHECK (
    status <> 'COMPLETED'
    OR completed_at IS NOT NULL
);

-- ==========================================
-- CANCELLATION CONSISTENCY
-- ==========================================

ALTER TABLE public.reservations
DROP CONSTRAINT IF EXISTS chk_reservation_cancellation;

ALTER TABLE public.reservations
ADD CONSTRAINT chk_reservation_cancellation
CHECK (
    status <> 'CANCELLED'
    OR cancelled_at IS NOT NULL
);

-- ==========================================
-- UNIQUE RESERVATION REFERENCE
-- ==========================================

CREATE UNIQUE INDEX IF NOT EXISTS
    uq_reservation_reference
ON public.reservations (
    reservation_reference
);

-- ==========================================
-- UNIQUE ACCESS TOKEN
-- ==========================================

CREATE UNIQUE INDEX IF NOT EXISTS
    uq_reservation_access_token
ON public.reservations (
    access_token_hash
);

-- ==========================================
-- ONE RESERVATION PER TABLE SESSION
-- ==========================================

CREATE UNIQUE INDEX IF NOT EXISTS
    uq_reservation_table_session
ON public.reservations (
    table_session_id
)
WHERE table_session_id IS NOT NULL;

-- ==========================================
-- SESSION MUST BELONG TO RESERVED TABLE
-- ==========================================

CREATE UNIQUE INDEX IF NOT EXISTS
    uq_table_sessions_id_table
ON public.table_sessions (
    id,
    table_id
);

ALTER TABLE public.reservations
DROP CONSTRAINT IF EXISTS fk_reservation_session_table;

ALTER TABLE public.reservations
ADD CONSTRAINT fk_reservation_session_table
FOREIGN KEY (
    table_session_id,
    table_id
)
REFERENCES public.table_sessions (
    id,
    table_id
);

-- ==========================================
-- AVAILABILITY LOOKUP INDEX
-- ==========================================

CREATE INDEX IF NOT EXISTS
    idx_reservation_availability
ON public.reservations (
    table_id,
    start_at,
    end_at
)
WHERE status IN (
    'PENDING',
    'CONFIRMED',
    'CHECKED_IN'
);

-- ==========================================
-- EXPIRATION LOOKUP INDEX
-- ==========================================

CREATE INDEX IF NOT EXISTS
    idx_reservation_pending_expiry
ON public.reservations (
    expires_at
)
WHERE status = 'PENDING';

-- ==========================================
-- PREVENT OVERLAPPING RESERVATIONS
-- ==========================================

CREATE EXTENSION IF NOT EXISTS btree_gist
WITH SCHEMA extensions;

SET LOCAL search_path TO public, extensions;

ALTER TABLE public.reservations
DROP CONSTRAINT IF EXISTS
    excl_reservation_table_time;

ALTER TABLE public.reservations
ADD CONSTRAINT excl_reservation_table_time
EXCLUDE USING gist (
    table_id WITH =,
    tstzrange(start_at, end_at, '[)') WITH &&
)
WHERE (
    status IN (
        'PENDING',
        'CONFIRMED',
        'CHECKED_IN'
    )
);

-- ==========================================
-- RESERVATION SETTINGS SINGLETON
-- ==========================================

ALTER TABLE public.reservation_settings
DROP CONSTRAINT IF EXISTS chk_reservation_settings_id;

ALTER TABLE public.reservation_settings
ADD CONSTRAINT chk_reservation_settings_id
CHECK (id = 1);

-- ==========================================
-- OPENING HOURS VALIDATION
-- ==========================================

ALTER TABLE public.reservation_settings
DROP CONSTRAINT IF EXISTS chk_reservation_opening_hours;

ALTER TABLE public.reservation_settings
ADD CONSTRAINT chk_reservation_opening_hours
CHECK (closing_time > opening_time);

-- ==========================================
-- SETTINGS VALIDATION
-- ==========================================

ALTER TABLE public.reservation_settings
DROP CONSTRAINT IF EXISTS chk_reservation_settings_values;

ALTER TABLE public.reservation_settings
ADD CONSTRAINT chk_reservation_settings_values
CHECK (
    reservation_duration_minutes BETWEEN 15 AND 480
    AND slot_interval_minutes BETWEEN 5 AND 120
    AND advance_booking_days BETWEEN 1 AND 365
    AND minimum_advance_minutes BETWEEN 0 AND 1440
    AND late_arrival_minutes BETWEEN 0 AND 60
    AND pending_expiry_minutes BETWEEN 5 AND 1440
    AND maximum_guests BETWEEN 1 AND 20
    AND time_zone = 'Asia/Colombo'
    AND reservation_duration_minutes * INTERVAL '1 minute'
        <= closing_time - opening_time
    AND late_arrival_minutes < reservation_duration_minutes
);

-- ==========================================
-- INSERT DEFAULT RESERVATION SETTINGS
-- ==========================================

INSERT INTO public.reservation_settings (
    id,
    reservation_enabled,
    opening_time,
    closing_time,
    reservation_duration_minutes,
    slot_interval_minutes,
    advance_booking_days,
    minimum_advance_minutes,
    late_arrival_minutes,
    pending_expiry_minutes,
    maximum_guests,
    auto_confirm,
    time_zone,
    created_at,
    updated_at,
    version
)
VALUES (
    1,
    TRUE,
    '08:00:00',
    '22:00:00',
    90,
    30,
    30,
    60,
    15,
    60,
    20,
    FALSE,
    'Asia/Colombo',
    NOW(),
    NOW(),
    0
)
ON CONFLICT (id) DO NOTHING;

-- ==========================================
-- DATABASE SECURITY
-- ==========================================

ALTER TABLE public.reservations
ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.reservation_settings
ENABLE ROW LEVEL SECURITY;

REVOKE ALL PRIVILEGES ON TABLE
    public.reservations,
    public.reservation_settings
FROM anon, authenticated;

COMMIT;