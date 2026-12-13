BEGIN;

ALTER TABLE public.customer_reviews
ADD COLUMN publication_consent BOOLEAN NOT NULL DEFAULT FALSE;

ALTER TABLE public.customer_reviews
ADD COLUMN publication_status VARCHAR(20) NOT NULL DEFAULT 'HIDDEN';

ALTER TABLE public.customer_reviews
ADD CONSTRAINT chk_review_publication_status
CHECK (
    publication_status IN (
        'PENDING',
        'PUBLISHED',
        'HIDDEN'
    )
);

ALTER TABLE public.customer_reviews
ADD CONSTRAINT chk_review_publication_consent
CHECK (
    publication_status = 'HIDDEN'
    OR (
        publication_consent = TRUE
        AND comment IS NOT NULL
        AND LENGTH(TRIM(comment)) > 0
    )
);

CREATE INDEX idx_customer_reviews_publication
ON public.customer_reviews (
    publication_status,
    created_at DESC
);

COMMIT;