-- Lokraj Electrical: database schema
-- Creates the six tables that inventory-api/main.py reads and writes.
-- Column names and types follow the Pydantic models and SQL in main.py.
--
-- Run once on an empty database:
--   psql -h localhost -U preshita -d inventory_db -f inventory-api/schema.sql

CREATE TABLE IF NOT EXISTS users (
    id          SERIAL PRIMARY KEY,
    name        VARCHAR(100) NOT NULL,
    role        VARCHAR(50)  NOT NULL,
    phone       VARCHAR(15)  UNIQUE,          -- 10-digit mobile used for OTP login; can be empty until first login
    created_at  TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS materials (
    id             SERIAL PRIMARY KEY,
    material_name  VARCHAR(150)  NOT NULL,
    unit           VARCHAR(30)   NOT NULL,
    unit_rate      NUMERIC(12,2) NOT NULL CHECK (unit_rate > 0)
);

CREATE TABLE IF NOT EXISTS sites (
    id           SERIAL PRIMARY KEY,
    site_name    VARCHAR(150) NOT NULL,
    location     VARCHAR(200) NOT NULL,
    contract_no  VARCHAR(100) NOT NULL,
    start_date   DATE NOT NULL,
    end_date     DATE NOT NULL,
    status       VARCHAR(30)  NOT NULL
);

CREATE TABLE IF NOT EXISTS material_usage (
    id             SERIAL PRIMARY KEY,
    site_id        INTEGER NOT NULL REFERENCES sites(id),
    material_id    INTEGER NOT NULL REFERENCES materials(id),
    user_id        INTEGER NOT NULL REFERENCES users(id),
    quantity_used  NUMERIC(12,2) NOT NULL CHECK (quantity_used > 0),
    usage_date     DATE NOT NULL,
    remarks        TEXT
);

CREATE TABLE IF NOT EXISTS mo_bills (
    id            SERIAL PRIMARY KEY,
    site_id       INTEGER NOT NULL REFERENCES sites(id),
    user_id       INTEGER NOT NULL REFERENCES users(id),
    mo_number     VARCHAR(50) NOT NULL,
    bill_date     DATE NOT NULL,
    total_amount  NUMERIC(14,2) NOT NULL DEFAULT 0 CHECK (total_amount >= 0),
    status        VARCHAR(30) NOT NULL
);

CREATE TABLE IF NOT EXISTS mo_bill_items (
    id           SERIAL PRIMARY KEY,
    mo_bill_id   INTEGER NOT NULL REFERENCES mo_bills(id) ON DELETE CASCADE,  -- items go with their bill
    material_id  INTEGER NOT NULL REFERENCES materials(id),
    quantity     NUMERIC(12,2) NOT NULL CHECK (quantity > 0),
    rate         NUMERIC(12,2) NOT NULL CHECK (rate > 0)
);

CREATE INDEX IF NOT EXISTS idx_material_usage_site ON material_usage(site_id);
CREATE INDEX IF NOT EXISTS idx_mo_bills_site       ON mo_bills(site_id);
CREATE INDEX IF NOT EXISTS idx_mo_bill_items_bill  ON mo_bill_items(mo_bill_id);
