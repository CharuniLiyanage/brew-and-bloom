BEGIN;

-- Only one active device per table

CREATE UNIQUE INDEX IF NOT EXISTS
    uq_table_devices_active_table
ON public.table_devices (table_id)
WHERE status = 'ACTIVE';

-- Valid device status

ALTER TABLE public.table_devices
DROP CONSTRAINT IF EXISTS chk_table_device_status;

ALTER TABLE public.table_devices
ADD CONSTRAINT chk_table_device_status
CHECK (status IN ('ACTIVE', 'REVOKED'));

-- Valid device name

ALTER TABLE public.table_devices
DROP CONSTRAINT IF EXISTS chk_table_device_name;

ALTER TABLE public.table_devices
ADD CONSTRAINT chk_table_device_name
CHECK (
    char_length(btrim(device_name))
    BETWEEN 1 AND 100
);

-- Revocation consistency

ALTER TABLE public.table_devices
DROP CONSTRAINT IF EXISTS chk_table_device_revocation;

ALTER TABLE public.table_devices
ADD CONSTRAINT chk_table_device_revocation
CHECK (
    (status = 'ACTIVE' AND revoked_at IS NULL)
    OR
    (status = 'REVOKED' AND revoked_at IS NOT NULL)
);

-- Failed pairing attempts

ALTER TABLE public.device_pairing_codes
DROP CONSTRAINT IF EXISTS chk_pairing_failed_attempts;

ALTER TABLE public.device_pairing_codes
ADD CONSTRAINT chk_pairing_failed_attempts
CHECK (failed_attempts BETWEEN 0 AND 5);

-- Pairing expiration

ALTER TABLE public.device_pairing_codes
DROP CONSTRAINT IF EXISTS chk_pairing_expiration;

ALTER TABLE public.device_pairing_codes
ADD CONSTRAINT chk_pairing_expiration
CHECK (expires_at > created_at);

-- Prevent simultaneously consumed and revoked codes

ALTER TABLE public.device_pairing_codes
DROP CONSTRAINT IF EXISTS chk_pairing_consumption;

ALTER TABLE public.device_pairing_codes
ADD CONSTRAINT chk_pairing_consumption
CHECK (
    used_at IS NULL
    OR revoked_at IS NULL
);

-- One unconsumed pairing code per table

CREATE UNIQUE INDEX IF NOT EXISTS
    uq_pairing_code_unconsumed_table
ON public.device_pairing_codes (table_id)
WHERE used_at IS NULL
AND revoked_at IS NULL;

-- Restrict direct database API access

ALTER TABLE public.table_devices
ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.device_pairing_codes
ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON public.table_devices
FROM anon, authenticated;

REVOKE ALL ON public.device_pairing_codes
FROM anon, authenticated;

COMMIT;