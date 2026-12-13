# Transition: moving the test site to www.lymefiber.net

How the DNS change works, and the exact steps to do it. What is left to do is also listed under "Launch" in `HANDOFF.md`.

## Status: the new site is live

As of **2026-12-13**, **https://www.lymefiber.net** shows the new site, served by Cloudflare Pages.

- **Phase 1 is done:** the nameservers were changed to Cloudflare's on 2026-12-12 (results in `dns/Testing NS Change - 12 Dec 2026.md`).
- **The Phase 2 switch is done:** `www` points to the new site, the bare `lymefiber.net` redirects to it, and search engines are allowed in.
- **Still to do:** any checks in section 2.4 not yet made (email, editor login, Traffic report), and the cleanup under "Afterward".

The rest of this document is the plan as it was written before launch. Keep it for the rollback steps and as a record. **Don't re-import `dns/lymefiber.net.zone` as it stands:** its `www` and `lymefiber.net` A records still point to the old WordPress server.

## The plan in one paragraph

lymefiber.net's **DNS moves from DreamHost to Cloudflare**. The domain stays **registered** at DreamHost; only its nameservers change. (The earlier plan kept DNS at DreamHost, but DreamHost only allows a custom `www` CNAME if the domain is set to "DNS Only", which turns off its web hosting, so nothing would be left at DreamHost to redirect the bare `lymefiber.net`.) With DNS at Cloudflare:

- **`www.lymefiber.net`** is served by Cloudflare Pages: the new site.
- **`lymefiber.net`** is redirected by a Cloudflare Redirect Rule to `https://www.lymefiber.net`, **keeping the path**.
- **Email and everything else** stays where it is today. Its DNS records are copied to Cloudflare unchanged.

An old link then travels like this:

```
https://lymefiber.net/faq/
  → (Cloudflare Redirect Rule)  https://www.lymefiber.net/faq/
  → (site's own redirect)       https://www.lymefiber.net/support/faq/
```

The second hop comes from `src/data/redirects.yaml`, applied by the site's middleware.

## Two phases

The work is split so that the risky part (moving DNS) happens with no visible change, well before launch:

- **Phase 1: Move DNS to Cloudflare.** Do this a week or so **before** launch. Cloudflare gets an exact copy of today's records, so the WordPress site and email keep working as they are. Nameserver changes can take up to two days to reach everyone, so leave time.
- **Phase 2: Launch day.** After the WCVT cutover, once managers have approved https://test.lymefiber.net. Point `www` at the new site and turn on the bare-domain redirect. These changes are in Cloudflare and take effect within minutes.

DreamHost's dashboard menu names, and Cloudflare's, change from time to time, so the names below may differ slightly.

---

## Phase 1: Move DNS to Cloudflare

### 1.1 The zone file: every record, ready to import

`dns/lymefiber.net.zone` holds all 62 of lymefiber.net's DNS records in standard BIND format, plus a 63rd that is only for testing: the TXT record `rich.lymefiber.net`, which isn't at DreamHost. The 62 were copied from DreamHost's DNS page on 2026-12-08, and every value was checked against DreamHost's nameserver on 2026-12-10. It is in git along with DreamHost's original export (`dns/Dreamhost DNS names.txt` and `.xlsx`); DNS records are public, so nothing here is secret. `dns/compare-dns.sh` checks that two nameservers (for example Cloudflare's and DreamHost's) give the same answers for every record in the file.

What's in it, in summary:

- **Web:** `lymefiber.net` and `www` (the WordPress server, `69.163.231.55`, until launch day), `test` (the new site), and DreamHost's `ftp`, `ssh`, `mysql`, `myaccount` and `mailboxes` names.
- **Email (DreamHost, through MailChannels):** MX, SPF, DMARC and DreamHost DKIM for both `lymefiber.net` and the **`notices.lymefiber.net`** mail domain, plus `mail`, `webmail` and the `autoconfig`/`_autodiscover` records mail programs use for setup.
- **Other services that send mail as lymefiber.net:** three Amazon SES DKIM records and `_amazonses`; three SendGrid accounts (`s1`/`s2`, `sg`/`sg2`, the `em…` and `url…` names, and the `notices` ones); Twilio verification.
- **Gaiia and WCVT:** `order`, `account`, `order-sandbox`, `account-sandbox`, and `order-wcvt` (CrowdFiber).

Left out on purpose:

- DreamHost's **NS** records: Cloudflare uses its own nameservers.
- **`_dmarc.notices.lymefiber.net.lymefiber.net`**: a typo at DreamHost that doubled the domain. It does nothing; `_dmarc.notices` (included) is the real one.

**Proxy status is already set in the file:** every A and CNAME record is marked **DNS only** (grey cloud), except `test`, which is proxied (orange). This matters:

- `order`, `account` and the sandboxes point to Gaiia (hosted on Vercel), which issues its own certificates and breaks if Cloudflare proxies it.
- The mail, `ssh`, `ftp` and `mysql` names must reach DreamHost's servers directly; Cloudflare's proxy only carries web traffic.
- Proxying `lymefiber.net` and `www` in Phase 1 would change how the WordPress site is served; they stay grey until Phase 2.

lymefiber.net has no DNSSEC (no DS record), so nothing needs turning off before the nameserver change.

**If DreamHost's records change before Phase 1** (for example a new DKIM key, or a service added), update the zone file to match. To rebuild it from scratch, copy the records from DreamHost's panel (**Websites → Manage Websites → lymefiber.net → DNS**). Each line must give the full name with a trailing dot, quote TXT values (split into 255-character pieces), and end CNAME, MX and SRV targets with a dot.

### 1.2 Add lymefiber.net to Cloudflare and import the zone file

1. Go to **https://dash.cloudflare.com** and log in with your own account.
2. On the account home page, click **Add a domain** (or **Onboard a domain**).
3. Enter `lymefiber.net`. For how to bring in the DNS records, choose **Upload a DNS zone file** if offered, and pick `dns/lymefiber.net.zone`. (If that choice isn't offered, choose **Manually enter DNS records**, carry on through the plan choice, then import from the domain's **DNS → Records → Import and Export → Import**.) Don't use the quick scan: it misses records and may proxy some of them.
4. Choose the **Free** plan.
5. If the import page asks whether to **proxy imported records**, leave it **off**. The file sets each record's proxy status itself.
6. Check the result on **DNS → Records**:
   - There should be **63 records**: the 62 real ones, plus the `rich` TXT record, which is only for testing.
   - Every record shows **DNS only** (grey cloud) except `test`.
   - Delete anything Cloudflare added that isn't in the zone file. **There must be no records pointing anywhere new.**
7. Cloudflare shows **two nameservers** (names like `xxx.ns.cloudflare.com`). Write them down.

### 1.3 Change the nameservers at DreamHost

1. In **https://panel.dreamhost.com**, go to **Domains → Registrations** (or **Manage Domains**), find **lymefiber.net** and open its **nameservers** setting.
2. Replace `ns1.dreamhost.com`, `ns2.dreamhost.com` and `ns3.dreamhost.com` with the two Cloudflare nameservers.
3. Save.

**Do not** change lymefiber.net's hosting at DreamHost (don't set it to DNS Only, Redirect, or anything else). The WordPress site keeps being served from DreamHost because Cloudflare's copy of the `lymefiber.net` and `www` records still points there. And if Phase 1 has to be undone, DreamHost's own DNS records are still intact.

### 1.4 Wait, then check

Cloudflare emails you when the domain is **Active** (usually within hours; up to two days). Then check from a terminal:

```
dig +short NS lymefiber.net          # the two Cloudflare nameservers
dig +short MX lymefiber.net          # mx1/mx2.mailchannels.net
dig +short TXT lymefiber.net         # the SPF record
dig +short www.lymefiber.net         # 69.163.231.55 (still WordPress)
dig +short order.lymefiber.net       # checkout.gaiia.systems…
dig +short MX notices.lymefiber.net  # mx1/mx2.mailchannels.net
```

And by hand:

- https://lymefiber.net/ and https://www.lymefiber.net/ still show the WordPress site, with no certificate warning.
- https://test.lymefiber.net/ still shows the new site.
- https://order.lymefiber.net/ and https://account.lymefiber.net/ still work.
- **Email:** send a message to and from a `@lymefiber.net` address and confirm both arrive. Check that webmail works, and that mail from the services that send as lymefiber.net (through SendGrid and Amazon SES) still arrives without landing in spam.

### Phase 1 rollback

At DreamHost, set the nameservers back to `ns1.dreamhost.com`, `ns2.dreamhost.com` and `ns3.dreamhost.com`. DreamHost's records were never changed, so everything returns to how it was as the change spreads.

---

## Phase 2: Launch day

### 2.1 Before switching

1. **Update Site Settings** in the editor with WCVT's phone numbers, emails, portal and sign-up addresses.
2. **Make www the site's own address** (a code change, then push). Change these to `https://www.lymefiber.net`:
   - `site` in `astro.config.mjs`
   - the fallback address in `src/layouts/BaseLayout.astro`
   - `site_url` in `public/admin/config.yml`
   - the `Sitemap:` line in `public/robots.txt`

   **Done:** merged into `main` on 2026-12-13.

   This fixes the sitemap, robots.txt, canonical links and social-sharing previews.
3. **Let search engines in:** in the Cloudflare Pages project, delete the `SITE_NOINDEX` variable (Settings → Variables), then redeploy (Deployments → ⋯ → Retry).
4. **Back up WordPress** (files and database), in case you need to roll back.

   Log in with `ssh` as the site's DreamHost user (the username and password are in Bitwarden). The site's files are in `~/lymefiber.net/`.

### 2.2 Attach www.lymefiber.net to the Pages project

1. In **https://dash.cloudflare.com**, choose **Workers & Pages** in the left sidebar (on newer dashboards it may be **Compute (Workers)**).
2. Click the **`lymefiber-site`** project and open the **Custom domains** tab. (`test.lymefiber.net` is already listed, which confirms you're in the right project.)
3. Click **Set up a custom domain**, enter `www.lymefiber.net`, and click **Continue**.
4. When asked how to set it up, choose **Cloudflare DNS** (lymefiber.net's DNS is now on Cloudflare).
5. Cloudflare offers to replace the existing `www` record (today an A record to the WordPress server) with a CNAME to `lymefiber-site.pages.dev`. Accept, then **Activate domain**.
6. Wait until `www.lymefiber.net` shows **Active**. This is usually a few minutes; Cloudflare issues the certificate itself.

This is the moment the switch happens: `www.lymefiber.net` now shows the new site.

The direct link to this page has the form `https://dash.cloudflare.com/<account-id>/pages/view/lymefiber-site/domains`.

### 2.3 Redirect the bare lymefiber.net to www

1. In the Cloudflare dashboard, open the **lymefiber.net** domain, then **DNS → Records**.
2. Edit the `lymefiber.net` A record (today `69.163.231.55`, the WordPress server): change its value to `192.0.2.1` and set it to **Proxied** (orange cloud). The address `192.0.2.1` is a placeholder that is never contacted: the redirect rule below answers every request first. The record only needs to exist and be proxied so that Cloudflare receives the traffic.
3. Go to **Rules → Overview → Create rule → Redirect Rule** (or **Rules → Redirect Rules**). Use the **"Redirect from root to WWW"** template if offered; otherwise set:
   - **Rule name:** `lymefiber.net to www`
   - **If incoming requests match:** Custom filter expression, **Hostname** **equals** `lymefiber.net`
   - **Then:** URL redirect, **Type:** Dynamic, **Expression:** `concat("https://www.lymefiber.net", http.request.uri.path)`
   - **Status code:** 301
   - **Preserve query string:** on
4. Deploy the rule.
5. Under **SSL/TLS → Edge Certificates**, turn on **Always Use HTTPS**.

### 2.4 Check everything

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
- `https://order.lymefiber.net/` and `https://account.lymefiber.net/` still work.

Email:

- Send a message to and from a `@lymefiber.net` address and confirm both arrive.

### Phase 2 rollback

All in the Cloudflare dashboard; it takes effect within minutes:

1. Pages project → Custom domains: remove `www.lymefiber.net`.
2. DNS → Records: set `www` back to an **A** record `69.163.231.55`, **DNS only**. Set `lymefiber.net` back to `69.163.231.55`, **DNS only**.
3. Rules: turn off the `lymefiber.net to www` redirect rule.

The WordPress site returns, as long as its hosting at DreamHost was left alone.

---

## Afterward

- Update the GitHub OAuth App's Homepage URL to `https://www.lymefiber.net`. (The editor address in `EDITING.md` is done.)
- Optional: remove `test.lymefiber.net` from the Pages project's Custom domains and delete its DNS record in Cloudflare.
- Remove the test TXT record `rich.lymefiber.net` (the 63rd record) from Cloudflare's DNS, and from `dns/lymefiber.net.zone`. Nothing uses it.
- Once the new site has run cleanly for a while (and the WordPress backup is safe), set lymefiber.net to **DNS Only** at DreamHost, or otherwise end its web hosting. That doesn't affect anything, since DreamHost's DNS is no longer used. Keep the DreamHost **email** and the **domain registration**.
- If DreamHost ever changes a mail record (for example a new DKIM key), the change has to be made by hand in Cloudflare, since DreamHost no longer manages the DNS.
