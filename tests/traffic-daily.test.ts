import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { beforeEach, describe, expect, test } from 'vitest';
import { handle } from '../functions/_middleware.js';
import { handleReport } from '../functions/api/traffic.js';
import { _clearEditorCache } from '../functions/_lib/report.js';
import { dayCounts } from '../public/admin/traffic/report.js';

const RULES = '/faq/ /support/faq/ 301\n';
const NOW = Date.parse('2026-11-24T20:00:00Z');
const HOUR = 60 * 60 * 1000;

/** A real SQLite database made from schema.sql, with the part of D1's interface the site uses. */
function realDb() {
  const sqlite = new DatabaseSync(':memory:');
  sqlite.exec(readFileSync('functions/schema.sql', 'utf8'));
  return {
    sqlite,
    prepare: (sql: string) => ({
      bind: (...args: any[]) => ({
        run: async () => sqlite.prepare(sql).run(...args),
        all: async () => ({ results: sqlite.prepare(sql).all(...args) }),
      }),
    }),
  };
}
type Db = ReturnType<typeof realDb>;

async function visit(db: Db, url: string, opts: { status?: number; method?: string; now?: number; rand?: number } = {}) {
  const waited: Promise<unknown>[] = [];
  const res = await handle({
    request: new Request(url, { method: opts.method ?? 'GET' }),
    env: { TRAFFIC_DB: db },
    next: async () => new Response(null, { status: opts.status ?? 200 }),
    waitUntil: (p: Promise<unknown>) => { waited.push(p); },
  } as any, RULES, opts.now ?? NOW, () => opts.rand ?? 0.5);
  await Promise.all(waited);
  return res;
}

async function report(db: Db, host = '', now = NOW) {
  const request = new Request(`https://lymefiber.net/api/traffic?host=${host}`, { headers: { Authorization: 'Bearer x' } });
  const gh = async () => new Response(JSON.stringify({ permissions: { push: true } }));
  const res = await handleReport({ request, env: { TRAFFIC_DB: db } } as any, now, gh as any);
  expect(res.status).toBe(200);
  return res.json() as Promise<any>;
}

let db: Db;
beforeEach(() => { db = realDb(); _clearEditorCache(); });

describe('daily total', () => {
  test('counts pages, PDFs, 404s and redirects together', async () => {
    await visit(db, 'https://lymefiber.net/');
    await visit(db, 'https://lymefiber.net/plans/');
    await visit(db, 'https://lymefiber.net/documents/LymeFiber-Privacy-Policy.pdf');
    await visit(db, 'https://lymefiber.net/nope', { status: 404 });
    await visit(db, 'https://lymefiber.net/faq/');
    expect((await report(db)).days).toEqual([{ day: '2026-11-24', total: 5, notFound: 1, redirects: 1 }]);
  });

  test('a page the browser already has (304) counts', async () => {
    await visit(db, 'https://lymefiber.net/plans/', { status: 304 });
    expect((await report(db)).days[0].total).toBe(1);
  });

  test.each([
    ['robots.txt', 'https://lymefiber.net/robots.txt', {}],
    ['an icon', 'https://lymefiber.net/apple-touch-icon.png', {}],
    ['an API call', 'https://lymefiber.net/api/traffic/', {}],
    ['a POST', 'https://lymefiber.net/plans/', { method: 'POST' }],
    ['one slice of a PDF (206)', 'https://lymefiber.net/documents/a.pdf', { status: 206 }],
    ['adding a missing final slash (308)', 'https://lymefiber.net/plans', { status: 308 }],
  ])('%s does not count', async (_name, url, opts) => {
    await visit(db, url, opts);
    expect((await report(db)).days).toEqual([]);
  });

  test('days are Eastern days', async () => {
    await visit(db, 'https://lymefiber.net/', { now: Date.parse('2026-11-24T03:00:00Z') }); // 10 PM Nov 23
    expect((await report(db)).days).toEqual([{ day: '2026-11-23', total: 1, notFound: 0, redirects: 0 }]);
  });

  test('follows the site address filter, and lists addresses that only had page views', async () => {
    await visit(db, 'https://lymefiber.net/');
    await visit(db, 'https://test.lymefiber.net/');
    await visit(db, 'https://test.lymefiber.net/plans/');
    expect((await report(db)).days[0].total).toBe(3);
    const one = await report(db, 'test.lymefiber.net');
    expect(one.days[0].total).toBe(2);
    expect(one.hosts).toEqual(['lymefiber.net', 'test.lymefiber.net']);
  });

  test('a day logged before counting began has no total', async () => {
    db.sqlite.prepare('INSERT INTO hits (ts, host, path, status) VALUES (?, ?, ?, ?)').run(NOW - 48 * HOUR, 'lymefiber.net', '/x', 404);
    await visit(db, 'https://lymefiber.net/');
    expect((await report(db)).days).toEqual([
      { day: '2026-11-22', total: null, notFound: 1, redirects: 0 },
      { day: '2026-11-24', total: 1, notFound: 0, redirects: 0 },
    ]);
  });

  // The log keeps exactly 168 hours, so its oldest day is cut short; a whole-day total beside it would mislead.
  test('the partly expired oldest day has no total', async () => {
    const oldest = NOW - 7 * 24 * HOUR;
    await visit(db, 'https://lymefiber.net/nope', { status: 404, now: oldest + HOUR });
    await visit(db, 'https://lymefiber.net/', { now: oldest + 24 * HOUR });
    expect((await report(db)).days).toEqual([
      { day: '2026-11-17', total: null, notFound: 1, redirects: 0 },
      { day: '2026-11-18', total: 1, notFound: 0, redirects: 0 },
    ]);
  });

  test.each(['report', 'visit'])('old totals are deleted by a %s', async (how) => {
    await visit(db, 'https://lymefiber.net/', { now: NOW - 10 * 24 * HOUR });
    if (how === 'report') await report(db);
    else await visit(db, 'https://lymefiber.net/nope', { status: 404, rand: 0.001 });
    expect(db.sqlite.prepare("SELECT * FROM daily WHERE day < '2026-11-24'").all()).toEqual([]);
  });

  test('if the daily table has not been created, pages, the log and the report still work', async () => {
    db.sqlite.exec('DROP TABLE IF EXISTS daily');
    expect((await visit(db, 'https://lymefiber.net/')).status).toBe(200);
    await visit(db, 'https://lymefiber.net/nope', { status: 404 });
    expect((await report(db)).days).toEqual([{ day: '2026-11-24', total: null, notFound: 1, redirects: 0 }]);
  });
});

describe('dayCounts', () => {
  test('shows total / 404s / redirects', () => {
    expect(dayCounts({ total: 412, notFound: 12, redirects: 30 })).toBe('412 / 12 / 30');
  });
  test('shows a dash when there is no total', () => {
    expect(dayCounts({ total: null, notFound: 9, redirects: 25 })).toBe('– / 9 / 25');
  });
});
