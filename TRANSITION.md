# Transition: moving test site to www.lymefiber.net

How the DNS change works on launch day, and the exact steps to do it. Do this after the WCVT cutover, once managers have approved the test site at https://test.lymefiber.net. See also the "Launch day" checklist in `HANDOFF.md`.

## The plan in one paragraph

DNS stays at **DreamHost**; it is not moving to Cloudflare. Cloudflare Pages can serve a subdomain such as `www` through a CNAME at another DNS provider, but it cannot serve the bare `lymefiber.net` unless Cloudflare runs the DNS. So:

- **`www.lymefiber.net`** → CNAME to `lymefiber-site.pages.dev` (Cloudflare Pages) → the new site.
- **`lymefiber.net`** → stays at DreamHost, which redirects it to `https://www.lymefiber.net`, **keeping the path**.

An old link then travels like this:

```
https://lymefiber.net/faq/
  → (DreamHost redirect)   https://www.lymefiber.net/faq/
  → (site's own redirect)  https://www.lymefiber.net/support/faq/
```

The second hop comes from `src/data/redirects.yaml`, applied by the site's middleware.

## What does not change

- **Email:** MX, SPF, DKIM and DMARC records stay exactly as they are at DreamHost.
- **`order.lymefiber.net` and `account.lymefiber.net`:** separate records; leave them alone.
- **`test.lymefiber.net`:** keeps working until you choose to remove it (step 8).

## Before the DNS change

1. **Update Site Settings** in the editor with WCVT's phone numbers, emails, portal and sign-up addresses.
2. **Make www the site's own address** (a code change, then push). Change these to `https://www.lymefiber.net`:
   - `site` in `astro.config.mjs`
   - the fallback address in `src/layouts/BaseLayout.astro`
   - `site_url` in `public/admin/config.yml`

   This fixes the sitemap, canonical links and social-sharing previews.
3. **Let search engines in:** in the Cloudflare Pages project, delete the `SITE_NOINDEX` variable (Settings → Variables), then redeploy (Deployments → ⋯ → Retry).
4. **Back up WordPress** (files and database), in case you need to roll back.

## Step 1: Attach www.lymefiber.net in Cloudflare (do this first)

If DNS sends visitors to Cloudflare before Cloudflare knows the domain, they get a 522 error. So attach the domain in Cloudflare **before** changing DNS at DreamHost.

1. Go to **https://dash.cloudflare.com** and log in with your own account.
2. In the left sidebar, choose **Workers & Pages** (on newer dashboards it may be **Compute (Workers)**).
3. Click the **`lymefiber-site`** project.
4. Open the **Custom domains** tab. (`test.lymefiber.net` should already be listed there, which confirms you're in the right project.)
5. Click **Set up a custom domain**.
6. Enter `www.lymefiber.net` and click **Continue**.
   - When asked how to set it up, choose **My DNS provider** (not "Cloudflare DNS"), because lymefiber.net's DNS stays at DreamHost.
7. Cloudflare says to add a CNAME at your DNS provider: `www` → `lymefiber-site.pages.dev`. Click **Activate domain**.
8. The domain shows as **Pending** (or "Verifying") until the DreamHost record changes in Step 2. That's expected.

The direct link to this page has the form `https://dash.cloudflare.com/<account-id>/pages/view/lymefiber-site/domains`. Bookmark it once you've found it.

## Step 2: Point www at Cloudflare in DreamHost

This is the moment the switch actually happens.

1. Log in at **https://panel.dreamhost.com**.
2. Go to **Domains → DNS** (or **Manage Websites → lymefiber.net → DNS**).
3. Find the `www` record. Today it is an **A** record pointing to `69.163.231.55` (the WordPress server).
4. Replace it with a **CNAME**: name `www`, value `lymefiber-site.pages.dev`.
5. If DreamHost won't let you edit `www` because its web hosting manages that record, do Step 3 (Option A) first and try again. If it still won't, ask DreamHost support to let `www` be a custom CNAME.
6. Back in Cloudflare's **Custom domains** page, wait until `www.lymefiber.net` shows **Active**. Cloudflare issues the certificate itself; lymefiber.net has no CAA records, so nothing blocks it. Usually this takes minutes, sometimes up to an hour.

Visitors move to the new site as their cached DNS expires, usually within minutes to a few hours.

## Step 3: Redirect the bare domain at DreamHost

There are two ways to do this. Option A uses DreamHost's built-in Redirect. Option B keeps the current hosting and adds a rewrite rule. **Option B is the more predictable one** (it keeps the path for sure, keeps the certificate, and is easy to undo).

DreamHost renames its panel menus from time to time, so the names below may differ slightly.

### Option A: DreamHost's Redirect setting

1. In **https://panel.dreamhost.com**, go to **Websites → Manage Websites**.
2. Find **lymefiber.net** and click **Manage**.
3. Find the option to change how the site is hosted (often under a ⋯ menu or "Modify") and choose **Redirect**.
4. Set the destination to **`https://www.lymefiber.net`** and save.
5. Under **SSL/TLS** for lymefiber.net, confirm the free **Let's Encrypt** certificate is still active. Without it, `https://lymefiber.net/...` shows a security warning before redirecting.

Then check two things:

- **Is the path kept?** It's not certain DreamHost's Redirect keeps the path. Test that `https://lymefiber.net/faq/` goes to `https://www.lymefiber.net/faq/`, not to the home page. If it drops the path, switch to Option B.
- **Is `www` still the CNAME?** After switching to Redirect, DreamHost may try to redirect `www` too, which would loop. Open the DNS page and confirm `www` is still a CNAME to `lymefiber-site.pages.dev`.

Switching to Redirect takes lymefiber.net off WordPress hosting, so make sure the WordPress backup is done first.

### Option B: Keep the hosting and add an .htaccess rule

Once `www` is a CNAME to Cloudflare, the DreamHost web server only receives traffic for the bare `lymefiber.net`. Leave the hosting as it is, and put these lines at the **top** of the `.htaccess` file in the site's folder (usually `~/lymefiber.net/`), using SFTP or SSH as the site's DreamHost user:

`ssh wp_ztzbez@lymefiber.net` - password is in Bitwarden

Edit `/home/wp_ztzbez/lymefiber.net/.htaccess`

```apache
RewriteEngine On
RewriteCond %{HTTP_HOST} ^lymefiber\.net$ [NC]
RewriteRule ^(.*)$ https://www.lymefiber.net/$1 [R=301,L]
```

This keeps the path, keeps the existing Let's Encrypt certificate, and leaves WordPress in place. To undo it, delete those three lines.

## Step 4: Check everything

In a terminal:

```
curl -sI https://lymefiber.net/faq/ | grep -i location
curl -sI http://lymefiber.net/     | grep -i location
curl -sI http://www.lymefiber.net/ | grep -i location
```

The first two should show `https://www.lymefiber.net/...` (the first ending in `/faq/`). The third should show `https://www.lymefiber.net/`.

In a browser:

- `https://www.lymefiber.net/` shows the new site, with no certificate warning.
- `https://lymefiber.net/faq/` ends up at `https://www.lymefiber.net/support/faq/`.
- The editor login works at `https://www.lymefiber.net/admin/`.
- The Traffic report (`/admin/traffic/`) shows hits for `www.lymefiber.net`.

Email:

- Send a message to and from a `@lymefiber.net` address and confirm both arrive.

## Afterward

- Update the editor address in `EDITING.md` and the GitHub OAuth App's Homepage URL to `https://www.lymefiber.net`.
- Optional: remove `test.lymefiber.net` from Cloudflare's Custom domains and delete its CNAME at DreamHost.
- Keep the WordPress hosting (or at least its backup) until the new site has run cleanly for a while.

## Rolling back

If something goes wrong:

1. At DreamHost, change `www` back to an **A** record pointing to `69.163.231.55`.
2. Remove the bare-domain redirect: delete the `.htaccess` lines (Option B), or set lymefiber.net's hosting back to its previous type (Option A, which may require restoring WordPress from the backup).

The WordPress site returns as DNS caches expire.
