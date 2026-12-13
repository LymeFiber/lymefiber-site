# Hand-off notes

Everything account-specific is listed here so the site can be handed on.

## Account-specific values

| Value | Current | Referenced in |
|---|---|---|
| GitHub repository | `LymeFiber/lymefiber-site` (public; moved from `richb-hanover/lymefiber-site` on 2026-11-09) | `public/admin/config.yml` (`backend.repo`); `EDITING.md` links |
| Cloudflare Pages project | `lymefiber-site` → https://lymefiber-site.pages.dev, production branch `main` | Cloudflare dashboard |
| Domain registrar and DNS | Registrar: **DreamHost**. DNS: **Cloudflare** since 2026-12-12 (nameservers `beau.ns.cloudflare.com` and `haley.ns.cloudflare.com`; see `TRANSITION.md`). Email stays at DreamHost (MX via MailChannels); its records were copied to Cloudflare unchanged. If DreamHost changes a mail record, copy the change to Cloudflare by hand. | DreamHost panel → Domains; Cloudflare dashboard → lymefiber.net → DNS |
| Live address (since 2026-12-13) | https://www.lymefiber.net (Pages custom domain, Cloudflare DNS). The bare `lymefiber.net` is sent there by a Cloudflare Redirect Rule, keeping the path. | Pages project → Custom domains; Cloudflare → lymefiber.net → Rules |
| Test address | https://test.lymefiber.net (CNAME `test` → `lymefiber-site.pages.dev`, proxied, in Cloudflare DNS). Shows the same site as `www`. | Pages project → Custom domains |
| Build settings | Framework Astro, build `npm run build`, output `dist`; variable `NODE_VERSION=26`. (`SITE_NOINDEX=1` kept search engines out before launch; it was removed on 2026-12-13. Don't set it again, or the live site drops out of Google.) | Pages project → Settings |
| Editor login helper (Worker) | `lymefiber-cms-auth` → https://lymefiber-cms-auth.richard-e-brown.workers.dev | `public/admin/config.yml` (`backend.base_url`); source in `cms-auth/` |
| Login helper allowed sites | `lymefiber-site.pages.dev, test.lymefiber.net, lymefiber.net, www.lymefiber.net` | `cms-auth/wrangler.toml` (`ALLOWED_DOMAINS`) |
| GitHub OAuth App | "LymeFiber Site Editor", owned by GitHub user `richb-hanover`; callback `…workers.dev/callback` | Worker secrets `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET` (set in Cloudflare dashboard) |
| Traffic log database | Cloudflare D1 database `lymefiber-traffic` (tables `hits`, `searches` and `daily`), bound to the Pages project as `TRAFFIC_DB` (Production and Preview) | Pages project → Settings → Bindings; schema in `functions/schema.sql` |
| Functions failure mode | **Fail open** (if the free daily limit of 100,000 Function requests is reached, the site is served as plain static files: pages and redirects keep working from `dist/_redirects`; only logging stops) | Pages project → Settings → Runtime |
| Cloudflare ↔ GitHub link | GitHub app "Cloudflare Workers and Pages" installed on the **LymeFiber** organization, with `lymefiber-site` under Repository access | github.com/organizations/LymeFiber/settings/installations |

## Launch (done 2026-12-13)

The new site is live at **https://www.lymefiber.net**. DNS moved from DreamHost to Cloudflare on 2026-12-12, and `www` was switched from WordPress to the new site on 2026-12-13. The domain is still registered at DreamHost. A Cloudflare Redirect Rule sends the bare `lymefiber.net` to `www`, keeping the path. The steps, the reasons and **how to roll back** are in `TRANSITION.md`.

**Still to do or confirm:**

1. Confirm `@lymefiber.net` email works in both directions, and that the editor login and Traffic report work at `www`.
2. Confirm **Site Settings** has WCVT's phone numbers, emails, portal and sign-up addresses.
3. Change the GitHub OAuth App's Homepage URL to `https://www.lymefiber.net`.
4. Remove the test TXT record `rich.lymefiber.net` from Cloudflare's DNS and from `dns/lymefiber.net.zone`.
5. Optional: remove `test.lymefiber.net` from the Pages project's Custom domains, and its DNS record.
6. Later: end the WordPress hosting at DreamHost, once the new site has run cleanly for a while and there is a WordPress backup. Until then it is the way to roll back. Keep the DreamHost email and the domain registration.

## GitHub repository (done)

The repository belongs to the **LymeFiber** GitHub organization: `LymeFiber/lymefiber-site`. The editor (`backend.repo` in `public/admin/config.yml`), the `EDITING.md` links and the Cloudflare Pages connection all use it.

- The old address `richb-hanover/lymefiber-site` still redirects to it, but use the LymeFiber address in new clones and settings.
- The GitHub OAuth App ("LymeFiber Site Editor") is still owned by `richb-hanover`. To hand it on: OAuth App settings → Transfer ownership to the LymeFiber organization, or create a new one there and update the Worker secrets `GITHUB_CLIENT_ID` and `GITHUB_CLIENT_SECRET`.
- Editors are added as organization members or repository collaborators (see `EDITING.md`, "Adding an editor").

## Who has access, and how it passes on

**Cloudflare:** each person has their own login; successors are invited as members (decided 2026-11-08).

- The account was created by the project owner with their own login and their own two-factor authentication. Nobody shares a password.
- To add someone: **Manage Account → Members → Invite**, with the **Super Administrator** role. They accept from their email and set up their own two-factor.
- To hand over: invite the successor, confirm they can log in, then they remove the departing person's membership.
- Keep at least two Super Administrators at all times (for example, a second board member), so the account is never locked to one person who becomes unavailable.
- Because lymefiber.net's DNS is on Cloudflare, a mistake in its DNS records (or losing access to the account) can also stop `@lymefiber.net` email, including email to any Cloudflare login that uses such an address. Prefer a non-`@lymefiber.net` email for at least one Super Administrator, and each person should keep their own two-factor backup codes.

**GitHub:** editors use their own GitHub accounts, added as collaborators on the repository. Day-to-day editing (outage notices, pages, PDFs) only needs GitHub access, not Cloudflare.

## Traffic report and redirects (Pages Functions)

`functions/_middleware.js` runs in front of every page except build assets (see `public/_routes.json`). It:

1. **Performs the redirects** from `src/data/redirects.yaml`. Cloudflare does not apply `_redirects` to requests that go through Functions, so the build writes the same rules to `functions/_lib/rules.generated.js` (git-ignored) and the middleware uses them, with the same matching code as the build (`functions/_lib/resolve.js`). `dist/_redirects` is still written, as a fallback if Functions stop (fail open).
2. **Logs each redirect and 404** to D1: time, site address, path, status, redirect target and referring page. No IP addresses or browser details. Rows older than 7 days are deleted automatically.
3. **Counts total hits per day** (pages, PDFs, 404s and redirects) for each site address, in the `daily` table. A count only, with no addresses or referrers.

Editors see the log at `/admin/traffic/` (button in the editor). It calls `/api/traffic` (`functions/api/traffic.js`), which only answers people whose GitHub sign-in can push to the repository.

**One-time setup** (already done if the table above has values):

1. Create the database: `npx wrangler@4.158.0 d1 create lymefiber-traffic` (or Cloudflare dashboard → Storage & Databases → D1 → Create).
2. Create the tables (safe to re-run; existing tables and data are left alone): `npx wrangler@4.158.0 d1 execute lymefiber-traffic --remote --file functions/schema.sql`.
3. Pages project → Settings → Bindings → Add → D1 database: variable name `TRAFFIC_DB`, database `lymefiber-traffic`. Do this for Production and Preview.
4. Pages project → Settings → Runtime → set **Fail open**.
5. Redeploy (Deployments → ⋯ → Retry) so the binding takes effect.

**Running it locally:**

```
npm run build
npx wrangler@4.158.0 pages dev dist --d1 TRAFFIC_DB
sqlite3 .wrangler/state/v3/d1/miniflare-D1DatabaseObject/*.sqlite < functions/schema.sql   # once
```

(`wrangler d1 execute --local` doesn't work here because the Pages project has no `wrangler.toml` binding.) Then http://localhost:8788/. To see the report locally, call the API with your own GitHub token: `curl -H "Authorization: Bearer $(gh auth token)" localhost:8788/api/traffic`.

## Site search (Pagefind)

The magnifying glass in the header opens a search box. It uses [Pagefind](https://pagefind.app/): `npm run build` runs `pagefind --site dist` after Astro, which writes a small search index to `dist/pagefind/`. Searching happens in the visitor's browser; there is no search server or account.

- Only each page's main content is indexed (`data-pagefind-body` on `<main>` in `BaseLayout.astro`; breadcrumbs are ignored; the 404 page passes `searchable={false}`). PDF contents are not indexed: PDFs are found by their title and description on the Documents page.
- The panel and its script are in `src/components/SiteSearch.astro`. With `astro dev` there is no index, so the panel says search works on the published site; use `npm run build` and `wrangler pages dev dist` to try it locally.
- Searches that find nothing (3+ characters, after a 2-second pause, Enter, or closing the panel; once per search per page view) are sent to `/api/search-miss` (`functions/api/search-miss.js`) and stored in the `searches` table, kept 7 days. They appear in the Traffic report. The decision logic is `src/lib/search-miss.ts`.
- `/pagefind/*` is excluded from Functions in `public/_routes.json`, so the index files don't count against the Functions quota.

**Removing it later** (when old-address traffic has died down):

1. Delete `functions/`, `public/_routes.json`, `public/admin/traffic/`, the `#traffic-link` button in `public/admin/index.html`, the generated-rules lines in `scripts/gen-redirects.mjs`, and the related tests. `dist/_redirects` then handles redirects again on its own. Site search keeps working; only the logging of unanswered searches stops (remove the `MissLogger` lines from `SiteSearch.astro`).
2. Remove the `TRAFFIC_DB` binding from the Pages project and delete the `lymefiber-traffic` database.

## Change log

### 2026-12-13

- **The new site is live** at https://www.lymefiber.net. See [Launch](#launch-done-2026-12-13).
- **Traffic history cleared** at 10:48 AM Eastern, so the Traffic report starts fresh from launch day. Most of that morning's logged 404s were automated scanners.

### 2026-12-12

- **DNS is now at Cloudflare.** Test results are in `dns/Testing NS Change - 12 Dec 2026.md`. `dns/compare-dns.sh` compares the records on two nameservers.

### 2026-12-08

- **DNS moves to Cloudflare.** This replaces the 2026-11-24 decision to keep DNS at DreamHost. DreamHost only allows a custom `www` CNAME after setting the domain to "DNS Only", which turns off its hosting, so it could no longer redirect the bare `lymefiber.net`. The domain stays registered at DreamHost, and email stays at DreamHost. Steps are in the new `TRANSITION.md`; the Launch day section was rewritten to match.

### 2026-11-29

- **Total hits per day in the Traffic report.** The daily counts now read total hits / 404s / redirects. The middleware adds to a count per day and site address in the new `daily` table; re-run `functions/schema.sql` to create it (step 2 of the [one-time setup](#traffic-report-and-redirects-pages-functions)). Until then the report shows – for the total. Each page view is one D1 write, out of the free 100,000 a day.

### 2026-11-24

- **Site search.** A magnifying glass in the header searches every page (Pagefind, built at deploy time). Searches that find nothing are logged and shown in the Traffic report. The `searches` table was added to `lymefiber-traffic` (`functions/schema.sql`).
- **DNS stays at DreamHost.** lymefiber.net will not move to Cloudflare. The launch steps now put the site at `www.lymefiber.net` (CNAME at DreamHost) with DreamHost redirecting the bare domain; this was replaced on 2026-12-08.
- **GitHub:** the repository is under the LymeFiber organization; the "Moving to LymeFiber's own GitHub organization" steps were replaced by a short note of what is done and what remains (the OAuth App).
- **Business broadband labels:** inside installation fee changed from $99 to $150 in the four Business PDFs and the FCC CSV, to match the Plans page. (Gaiia's own data still says $99.)
- **Traffic report.** A log of 404s and redirects for the last 7 days, visible to editors at `/admin/traffic/`. Redirects are now performed by `functions/_middleware.js` (see [Traffic report and redirects](#traffic-report-and-redirects-pages-functions)).
- **Redirects can be edited in the editor** (Redirects section). The comments at the top of `src/data/redirects.yaml` were replaced by hints in the editor; the editor may drop the group comments inside the file when it saves.
- **System Upgrade FAQ removed.** Its menu link is gone and the old `/system-upgrade-faq/` address now goes to `/support/`. The page text is kept in `document-sources/system-upgrade.md`.

### 2026-11-23

- **Broadband labels are now local PDFs.** The Broadband Fact Labels page links to `/documents/LymeFiber-<Plan name>.pdf` (e.g. `LymeFiber-Residential Basic.pdf`) instead of `order.lymefiber.net/broadband-facts/…`. When a label changes, upload a replacement PDF with the same name. The `labels_base_url` setting was removed (settings file, schema, editor and `EDITING.md`).
- **Links to renamed documents fixed.** The new policy PDFs added earlier today dropped the old dates and suffixes from their names, and the originals moved to `public/documents/OLD/`. Links in pages, the menu and the Documents list now point at the current files: Contractor List, Telephone User Guide, Phone Letter of Agency, Power Outages and Phone Service, E911 Disclaimer and Privacy Policy.
- **The site no longer links to the old WordPress site.** The only `lymefiber.net` addresses left are the sign-up (`order.lymefiber.net`) and billing (`account.lymefiber.net`) systems in Site Settings, `@lymefiber.net` email addresses, and the site's own future address.
- **Planned-maintenance banner is yellow** (dark text). Outage stays red and General notice stays green.
