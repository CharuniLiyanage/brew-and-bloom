BEGIN;

ALTER TABLE public.customer_reviews
ADD CONSTRAINT chk_reviews_food_rating
CHECK (food_rating BETWEEN 1 AND 5);

ALTER TABLE public.customer_reviews
ADD CONSTRAINT chk_reviews_service_rating
CHECK (service_rating BETWEEN 1 AND 5);

CREATE INDEX IF NOT EXISTS idx_reviews_created_at
ON public.customer_reviews (created_at DESC);

ALTER TABLE public.customer_reviews
ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.customer_reviews
FROM PUBLIC, anon, authenticated;

COMMIT;