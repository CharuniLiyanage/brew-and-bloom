BEGIN;

CREATE TABLE public.service_requests (

    id UUID PRIMARY KEY,

    table_session_id UUID NOT NULL
        REFERENCES public.table_sessions(id),

    request_type VARCHAR(30) NOT NULL,

    status VARCHAR(20) NOT NULL DEFAULT 'PENDING',

    accepted_by UUID
        REFERENCES public.users(id),

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    accepted_at TIMESTAMPTZ,

    completed_at TIMESTAMPTZ,

    CONSTRAINT chk_service_request_type
        CHECK (
            request_type IN (
                'CALL_WAITER',
                'WATER',
                'CUTLERY',
                'OTHER'
            )
        ),

    CONSTRAINT chk_service_request_status
        CHECK (
            status IN (
                'PENDING',
                'ACCEPTED',
                'COMPLETED',
                'CANCELLED'
            )
        ),

    CONSTRAINT chk_service_request_lifecycle
        CHECK (
            (
                status IN ('PENDING', 'CANCELLED')
                AND accepted_by IS NULL
                AND accepted_at IS NULL
                AND completed_at IS NULL
            )
            OR
            (
                status = 'ACCEPTED'
                AND accepted_by IS NOT NULL
                AND accepted_at IS NOT NULL
                AND completed_at IS NULL
            )
            OR
            (
                status = 'COMPLETED'
                AND accepted_by IS NOT NULL
                AND accepted_at IS NOT NULL
                AND completed_at IS NOT NULL
            )
        )
);

CREATE INDEX idx_service_requests_session
    ON public.service_requests(table_session_id);

CREATE INDEX idx_service_requests_status
    ON public.service_requests(status, created_at);

CREATE UNIQUE INDEX uq_service_request_active_session
    ON public.service_requests(table_session_id)
    WHERE status IN ('PENDING', 'ACCEPTED');

ALTER TABLE public.service_requests
    ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON public.service_requests
    FROM anon, authenticated;

COMMIT;