CREATE SCHEMA IF NOT EXISTS sandbox;
CREATE TABLE IF NOT EXISTS sandbox.gifts (
 id uuid PRIMARY KEY, request_key uuid UNIQUE NOT NULL, access_hash text NOT NULL, donor text NOT NULL,
 amount integer NOT NULL CHECK(amount BETWEEN 10000 AND 10000000),
 frequency text NOT NULL CHECK(frequency IN ('once','monthly')), state text NOT NULL DEFAULT 'pending',
 mandate text NOT NULL DEFAULT 'none', refunded integer NOT NULL DEFAULT 0 CHECK(refunded BETWEEN 0 AND amount),
 receipt uuid UNIQUE, reconciled boolean NOT NULL DEFAULT false, parent uuid REFERENCES sandbox.gifts(id),
 created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS sandbox.events (
 id uuid PRIMARY KEY,gift uuid NOT NULL REFERENCES sandbox.gifts(id),kind text NOT NULL,
 amount integer NOT NULL,actor text NOT NULL,created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS sandbox_events_gift ON sandbox.events(gift);
CREATE TABLE IF NOT EXISTS sandbox.provider (
 gift uuid PRIMARY KEY REFERENCES sandbox.gifts(id), amount integer NOT NULL,
 currency text NOT NULL DEFAULT 'INR', state text NOT NULL DEFAULT 'pending', refunded integer NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS sandbox.exports (
 id uuid PRIMARY KEY, actor text NOT NULL, filter text NOT NULL,
 row_count integer NOT NULL, created_at timestamptz NOT NULL DEFAULT now()
);
