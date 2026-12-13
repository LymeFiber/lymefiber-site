# Testing NS Change - 12 Dec 2026

**Conclusion:** Things seem to have worked as expected.
Switching the NS records from Dreamhost to Cloudflare returns answers exactly as expected. 

## Pre-switch of NS to Cloudflare 

`sh compare.dns.sh` runs exactly as expected.

### No recursion - explanation

`rich.lymefiber.net` doesn't exist on dreamhost;  
`test.lymefiber.net` has different TTL

```
?1 dns % sh compare-dns.sh
=== rich.lymefiber.net. TXT
  beau.ns.cloudflare.com:
    rich.lymefiber.net. TXT TTL=60 "rich1"
  ns3.dreamhost.com:
    (no records: NXDOMAIN)

=== test.lymefiber.net. CNAME
  beau.ns.cloudflare.com:
    test.lymefiber.net. CNAME TTL=300 lymefiber-site.pages.dev.
  ns3.dreamhost.com:
    test.lymefiber.net. CNAME TTL=60 lymefiber-site.pages.dev.

Checked 59 name/type pairs (name, type, TTL, value): 2 differ or are missing.
```

### Recursion to other name servers

Neither dreamhost or 8.8.8.8 know about `rich` because they recurse to ask Dreamhost

```
?1 dns % sh compare-dns.sh --recursion ns1.dreamhost.com 8.8.8.8
=== rich.lymefiber.net. TXT
  ns1.dreamhost.com:
    (no records: NXDOMAIN)
  8.8.8.8:
    (no records: NXDOMAIN)

Checked 59 name/type pairs (name, type, TTL, value): 1 differ or are missing.
```

## After  name server change to cloudflare

8:45am Change Dreamhost NS to `beau.ns.cloudflare.com` and `haley.ns.cloudflare.com` and wait...

~30 minutes later, it looks good. Comparing Dreamhost and Cloudflare gives the same answers.

```
√ dns % sh compare-dns.sh
=== rich.lymefiber.net. TXT
  beau.ns.cloudflare.com:
    rich.lymefiber.net. TXT TTL=60 "rich1"
  ns3.dreamhost.com:
    (no records: NXDOMAIN)

=== test.lymefiber.net. CNAME
  beau.ns.cloudflare.com:
    test.lymefiber.net. CNAME TTL=300 lymefiber-site.pages.dev.
  ns3.dreamhost.com:
    test.lymefiber.net. CNAME TTL=60 lymefiber-site.pages.dev.

Checked 59 name/type pairs (name, type, TTL, value): 2 differ or are missing.

```


Querying 8.8.8.8 shows that Cloudflare is answering for `rich.lymefiber.net`

```
?1 dns % sh compare-dns.sh --recursion ns1.dreamhost.com 8.8.8.8
=== rich.lymefiber.net. TXT
  ns1.dreamhost.com:
    (no records: NXDOMAIN)
  8.8.8.8:
    rich.lymefiber.net. TXT TTL=60 "rich1"

=== test.lymefiber.net. CNAME
  ns1.dreamhost.com:
    test.lymefiber.net. CNAME TTL=60 lymefiber-site.pages.dev.
  8.8.8.8:
    test.lymefiber.net. CNAME TTL=300 lymefiber-site.pages.dev.

Checked 59 name/type pairs (name, type, TTL, value): 2 differ or are missing.
```

