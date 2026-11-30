// Runs in front of every page that _routes.json sends to Functions.
// 1. Performs the site's redirects (Cloudflare does not apply _redirects to Function requests).
// 2. Logs each redirect and 404 to the TRAFFIC_DB D1 database for the editors' traffic report.
// 3. Counts all hits per day (pages, PDFs, 404s and redirects) in the same database.
// Logging must never change or break the visitor's response.
import { resolve } from './_lib/resolve.js';
import { countHit, logHit, pruneDaily, pruneOld } from './_lib/hits.js';
import rulesText from './_lib/rules.generated.js';

const PRUNE_CHANCE = 0.01;

export function onRequest(context) {
  return handle(context, rulesText);
}

export async function handle(context, rules, now = Date.now(), rand = Math.random) {
  const { request } = context;
  const url = new URL(request.url);
  const loggable = request.method === 'GET' || request.method === 'HEAD';

  const target = resolve(url.pathname, rules);
  if (target !== null) {
    const location = url.search && !target.includes('?') ? target + url.search : target;
    if (loggable) record(context, { ts: now, url, status: 301, target, request }, rand);
    return new Response(null, { status: 301, headers: { Location: location } });
  }

  const response = await context.next();
  if (loggable && response.status === 404) record(context, { ts: now, url, status: 404, target: null, request }, rand);
  else if (loggable && isPageView(url.pathname, response.status)) count(context, now, url);
  return response;
}

/** A page or PDF was served. Icons, robots.txt, API calls and partial PDF downloads (206) don't count. */
function isPageView(path, status) {
  return (status === 200 || status === 304) && !path.startsWith('/api/') && (path.endsWith('/') || /\.pdf$/i.test(path));
}

/** Add to the day's total. Separate from record() so a failure here can't lose a logged hit. */
function count(context, ts, url) {
  const db = context.env?.TRAFFIC_DB;
  if (!db) return;
  context.waitUntil((async () => {
    try {
      await countHit(db, { ts, host: url.host });
    } catch {
      // A counting failure must not affect the site.
    }
  })());
}

function record(context, { ts, url, status, target, request }, rand) {
  const db = context.env?.TRAFFIC_DB;
  if (!db) return;
  count(context, ts, url);
  const hit = {
    ts,
    host: url.host,
    path: url.pathname + url.search,
    status,
    target,
    referrer: request.headers.get('Referer'),
  };
  const work = (async () => {
    try {
      await logHit(db, hit);
      if (rand() < PRUNE_CHANCE) {
        await pruneOld(db, ts);
        await pruneDaily(db, ts);
      }
    } catch {
      // A logging failure must not affect the site.
    }
  })();
  context.waitUntil(work);
}
