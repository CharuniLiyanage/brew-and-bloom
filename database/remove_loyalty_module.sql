-- Brew & Bloom: retire unused loyalty module.
-- Run only after stopping the backend and backing up your development database.
-- The guard will refuse to drop any loyalty customer/reward/claim data.
-- Existing menu, tables, reservations, users, bills and payments are not dropped.
BEGIN;

DO $$
DECLARE
    table_name TEXT;
    row_count BIGINT;
BEGIN
    FOREACH table_name IN ARRAY ARRAY[
        'loyalty_entries',
        'loyalty_bill_claims',
        'loyalty_vouchers',
        'loyalty_rewards',
        'loyalty_accounts',
        'loyalty_settings'
    ]
    LOOP
        IF to_regclass('public.' || table_name) IS NOT NULL THEN
            EXECUTE format('LOCK TABLE public.%I IN ACCESS EXCLUSIVE MODE', table_name);
            IF table_name <> 'loyalty_settings' THEN
                EXECUTE format('SELECT COUNT(*) FROM public.%I', table_name) INTO row_count;
                IF row_count > 0 THEN
                    RAISE EXCEPTION 'Cleanup stopped: % contains % rows. Preserve this data before proceeding.',
                        table_name, row_count;
                END IF;
            END IF;
        END IF;
    END LOOP;
END $$;

-- Dependency order; never CASCADE.
DROP TABLE IF EXISTS public.loyalty_entries RESTRICT;
DROP TABLE IF EXISTS public.loyalty_bill_claims RESTRICT;
DROP TABLE IF EXISTS public.loyalty_vouchers RESTRICT;
DROP TABLE IF EXISTS public.loyalty_rewards RESTRICT;
DROP TABLE IF EXISTS public.loyalty_accounts RESTRICT;
DROP TABLE IF EXISTS public.loyalty_settings RESTRICT;

-- This specific index was introduced by the reward catalogue migration.
DROP INDEX IF EXISTS public.uq_loyalty_product_size_pair RESTRICT;

COMMIT;

-- Expected: no rows.
SELECT tablename
FROM pg_tables
WHERE schemaname = 'public'
AND tablename IN (
    'loyalty_entries', 'loyalty_bill_claims', 'loyalty_vouchers',
    'loyalty_rewards', 'loyalty_accounts', 'loyalty_settings'
)
ORDER BY tablename;
