-- Traffic report log (D1 database lymefiber-traffic, bound as TRAFFIC_DB).
-- Safe to re-run after adding a table (existing tables are left alone): npx wrangler@4.158.0 d1 execute lymefiber-traffic --remote --file functions/schema.sql
CREATE TABLE IF NOT EXISTS hits (
  ts INTEGER NOT NULL,      -- time, UTC milliseconds
  host TEXT,                -- e.g. lymefiber.net, test.lymefiber.net
  path TEXT NOT NULL,       -- path and query string
  status INTEGER NOT NULL,  -- 404 or 301
  target TEXT,              -- where a redirect sent the visitor
  referrer TEXT             -- the page that linked here, if the browser said
);
CREATE INDEX IF NOT EXISTS hits_ts ON hits(ts);

-- Site searches that found nothing (logged by /api/search-miss).
CREATE TABLE IF NOT EXISTS searches (
  ts INTEGER NOT NULL,      -- time, UTC milliseconds
  host TEXT,                -- site address the search was made on
  query TEXT NOT NULL       -- the search text, at most 100 characters
);
CREATE INDEX IF NOT EXISTS searches_ts ON searches(ts);

-- Total hits per day (pages, PDFs, 404s and redirects). Only a count: no addresses or referrers.
CREATE TABLE IF NOT EXISTS daily (
  day TEXT NOT NULL,        -- Eastern date, e.g. 2026-11-30
  host TEXT NOT NULL,       -- site address
  total INTEGER NOT NULL,
  PRIMARY KEY (day, host)
) WITHOUT ROWID;
