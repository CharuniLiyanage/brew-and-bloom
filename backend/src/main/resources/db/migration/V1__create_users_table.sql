
-- Brew & Bloom
-- Migration V1: Create users table

CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,

    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,

    phone_number VARCHAR(20),
    profile_image_url TEXT,

    role VARCHAR(20) NOT NULL DEFAULT 'CUSTOMER',

    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    email_verified BOOLEAN NOT NULL DEFAULT FALSE,

    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT chk_users_role CHECK (
        role IN (
            'CUSTOMER',
            'CASHIER',
            'BARISTA',
            'WAITER',
            'ADMIN'
        )
    )
);

-- Protect user accounts from direct Supabase Data API access
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;

-- Prevent duplicate emails with different letter cases
CREATE UNIQUE INDEX idx_users_email_lower
ON users (LOWER(email));

-- Improve role-based queries
CREATE INDEX idx_users_role
ON users (role);

-- Automatically update modification timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_users_updated_at
BEFORE UPDATE ON users
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();
