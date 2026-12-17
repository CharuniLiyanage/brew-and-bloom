BEGIN;

ALTER TABLE public.receipt_access_tokens
ADD CONSTRAINT chk_receipt_token_hash
CHECK (
    token_hash ~ '^[0-9a-f]{64}$'
);

ALTER TABLE public.receipt_access_tokens
ADD CONSTRAINT chk_receipt_token_expiry
CHECK (
    expires_at > created_at
);

ALTER TABLE public.receipt_access_tokens
ENABLE ROW LEVEL SECURITY;

REVOKE ALL
ON TABLE public.receipt_access_tokens
FROM PUBLIC, anon, authenticated;

COMMIT;