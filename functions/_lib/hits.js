// Storage for the traffic report: one row per 404 or redirect, and a count of all hits per day, kept for seven days.
// `db` is the D1 binding TRAFFIC_DB (schema in functions/schema.sql).

export const RETENTION_MS = 7 * 24 * 60 * 60 * 1000;
const MAX_LEN = 500;
const MAX_QUERY = 100;

const cut = (s) => (s == null ? null : String(s).slice(0, MAX_LEN));

/** Record one hit. No IP addresses or user agents are stored. */
export async function logHit(db, { ts, host, path, status, target, referrer }) {
  await db
    .prepare('INSERT INTO hits (ts, host, path, status, target, referrer) VALUES (?, ?, ?, ?, ?, ?)')
    .bind(ts, cut(host), cut(path), status, cut(target), cut(referrer))
    .run();
}

const eastern = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York', year: 'numeric', month: '2-digit', day: '2-digit' });

/** The Eastern date of a time, as YYYY-MM-DD. */
export const easternDay = (ts) => eastern.format(ts);

/** Add one to the day's total hits for a site address. */
export async function countHit(db, { ts, host }) {
  await db
    .prepare('INSERT INTO daily (day, host, total) VALUES (?, ?, 1) ON CONFLICT (day, host) DO UPDATE SET total = total + 1')
    .bind(easternDay(ts), cut(host))
    .run();
}

/**
 * Delete daily totals that are out of range. The oldest day in the log is cut short partway
 * through, so its whole-day total is dropped too rather than shown beside partial counts.
 */
export async function pruneDaily(db, now) {
  await db.prepare('DELETE FROM daily WHERE day <= ?').bind(easternDay(now - RETENTION_MS)).run();
}

/** Daily totals for the retention period. */
export async function recentDaily(db, now) {
  const { results } = await db
    .prepare('SELECT day, host, total FROM daily WHERE day > ?')
    .bind(easternDay(now - RETENTION_MS))
    .all();
  return results;
}

/** Record a site search that found nothing. */
export async function logSearch(db, { ts, host, query }) {
  await db
    .prepare('INSERT INTO searches (ts, host, query) VALUES (?, ?, ?)')
    .bind(ts, cut(host), String(query).slice(0, MAX_QUERY))
    .run();
}

/** Delete hits and searches older than the retention period. */
export async function pruneOld(db, now) {
  await db.prepare('DELETE FROM hits WHERE ts < ?').bind(now - RETENTION_MS).run();
  await db.prepare('DELETE FROM searches WHERE ts < ?').bind(now - RETENTION_MS).run();
}

/** Searches that found nothing, from the retention period, newest first. */
export async function recentSearches(db, now) {
  const { results } = await db
    .prepare('SELECT ts, host, query FROM searches WHERE ts >= ? ORDER BY ts DESC')
    .bind(now - RETENTION_MS)
    .all();
  return results;
}

/** Hits from the retention period, newest first. */
export async function recentHits(db, now) {
  const { results } = await db
    .prepare('SELECT ts, host, path, status, target, referrer FROM hits WHERE ts >= ? ORDER BY ts DESC')
    .bind(now - RETENTION_MS)
    .all();
  return results;
}
