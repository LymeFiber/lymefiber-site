# Wording suggestions: putting the reader first

A friend noticed the site reads as "LymeFiber-centric" — lots of *we*, *our*, and *LymeFiber does…*. The fix is usually not to delete every "we", but to **lead with what the reader gets or needs to do**, and let LymeFiber be the helper in the sentence rather than its subject.

## General principles

1. **Start sentences with "you" or with the benefit.** "You get the same speed up and down" beats "Our service is symmetrical."
2. **Turn "Our goals" into "What you get."** Goals describe the organization; promises describe the customer's experience.
3. **Keep "we" where it reassures.** "We'll handle moving your number" is good — it tells the reader what they *don't* have to do. Keep those.
4. **Say "your neighbors," not "our community."** It invites the reader in instead of describing a group they may not belong to yet.
5. **Use headings that answer the reader's question** ("How do I keep my phone number?") rather than labels about the company ("Phone service").
6. **Put the action first.** Lead with what the reader should do, then explain why.

The Terms of Service page is a legal document and is left alone here.

---

## Home page (`home.md`)

**Hero description** (front matter `description`)

- Now: *A community-focused network with symmetrical speeds from 100 Mbps to 1 Gbps, no data caps, built by your neighbors.*
- Suggest: *Fast, reliable fiber internet at home or work — the same speed up and down, no data caps, built and owned by your neighbors.*

**"What is LymeFiber?"** → retitle **"Fiber internet for your home or business"**

- Now: *LymeFiber is a community-centered project offering fiber-optic Internet data service to residences, businesses, and public organizations in Lyme, and now in Orford and Hanover.*
- Suggest: *If you live or work in Lyme, Orford, or parts of Hanover, you can get fiber-optic internet from 100 Mbps up to 1 Gbps. Upload as fast as you download, with no data caps, starting at $72 a month.*

- Now: *Residential and business phone lines are available as an option starting at $25 per month.*
- Suggest: *Want a phone line too? Add one for $25 a month (home) or $35 (business).*

- Now: *For more information, see our Frequently Asked Questions.*
- Suggest: *Have questions? See the Frequently Asked Questions.*

**"Our goals"** → retitle **"What you can count on"**

| Now | Suggest |
| --- | --- |
| **Universal Coverage.** We aim to provide high-speed, fiber-optic-based Internet service to every reachable business and residence in our service area. | **Service for everyone.** If your home or business is reachable in the service area, you can get connected. |
| **Net Neutrality.** LymeFiber does not throttle or otherwise interfere with your data. | **Your data, untouched.** Your traffic is never throttled, blocked, or slowed. |
| **A Future-Proof Design.** Fiber-optic cable provides almost unlimited capacity for whatever new applications come along. | **Ready for what's next.** Fiber has room to grow, so your connection keeps up with new devices and services. |
| **Competitive Pricing.** The cost of our service is competitive with similar service elsewhere in the region. | **Fair prices.** You pay about what similar fiber service costs elsewhere in the region — with no contracts. |
| **Community Focus.** Bringing a needed service to our community is our primary goal. | **Local and accountable.** The network is owned by people who live here, so the folks you're helping fund are your neighbors. |

**Home page card** (`src/layouts/HomeLayout.astro`)

- Now: *FAQ, billing portal and how to reach us.*
- Suggest: *Pay your bill, get answers, or talk to a person.*

---

## Plans & Pricing (`plans.md`)

Mostly reader-focused already. A few tweaks:

- Now: *LymeFiber internet service is symmetrical: you send files and video at the same speed you receive them.*
- Suggest: *You send files and video as fast as you receive them — every plan has the same speed up and down.*

- Now: *We're happy to help you choose the right speed.*
- Suggest: *Not sure which speed you need? Call or email and you'll get a straight answer.*

- Now: *Larger homes may need a mesh Wi-Fi extender. LymeFiber can supply them at a cost of $7/month.*
- Suggest: *If Wi-Fi doesn't reach every room in a larger home, you can add a mesh extender for $7/month.*

- Now: ***Note:** We are limiting static IP assignments while we migrate to our new hub.*
- Suggest: ***Note:** Static IPs are limited during the network upgrade. Ask, and your request will be reviewed individually.*

- **Keeping your phone number:** good as is — "We'll handle the process" is reassuring. Consider leading with the benefit: *You can keep your current number. Please **do not cancel** your old service — the switch is handled for you.*

---

## Installation & Scheduling (`installation.md`)

- Now: *The first step is to sign up using our online subscription form. That puts you in our database and in line for a connection.*
- Suggest: *Start by signing up online. That holds your place in line for a connection — and you won't be billed until your service is working.*

- Now: *When we receive your subscription, we survey your property to see whether you qualify for a standard outside connection or need something more.*
- Suggest: *After you sign up, a surveyor visits your property to plan the best route for your connection and let you know if anything beyond a standard connection is needed.*

- Now: *We connect any building within 400 feet of the nearest drop connection point…at no additional charge.*
- Suggest: *If your building is within 400 feet of the nearest utility pole, the outside connection is included at no extra charge.*

- Now: *Our technicians run a high-capacity data cable from the NID to one location of your choice inside.*
- Suggest: *You choose where the connection comes inside; the technician runs the cable there.*

- **Wi-Fi router** paragraph: *Inside your home, the installers connect the NID to LymeFiber "ONT"…* → *Inside, the installer sets up your Wi-Fi router (called an "ONT"). It also has Ethernet ports if you want to plug in your own equipment.* (Also fixes the missing period and "LymeFiber 'ONT'" phrasing.)

- Now: *LymeFiber offers a choice of internet speeds. Unlike cable or DSL, our service is symmetrical…*
- Suggest: *Choose the speed that fits how you use the internet. Unlike cable or DSL, you upload as fast as you download.*

- Now: *If you need to change the date or time of a scheduled phone transfer visit, tell us at least 48 hours ahead.*
- Suggest: *Need to reschedule your phone transfer? Give at least 48 hours' notice so you don't lose calls.* (Then the explanation.)

---

## Exterior Connection (`exterior.md`)

This page reads like an internal procedure. Reframing it as "what happens and what you'll need to do" would help most.

- Opening: *LymeFiber's connection to you has three main components* → *Your connection has three parts:*

- Now: *Customer service can more details on pricing on a case-by-case basis.* (missing word)
- Suggest: *Call customer service for pricing on your specific situation.*

- **"Non-standard drops"** → retitle **"If your connection is long or underground"**
  - *Here is the process we use to install non-standard drops:* → *Here's what to expect:*
  - *LymeFiber conducts a survey for every premise… Our surveyor creates a quote…* → *A surveyor visits your property, measures the route, and gives you a quote.*
  - *After reviewing the quote, if you would like to move forward with our service please send us a deposit for 50% of quoted amount.* → *If you'd like to go ahead, pay a 50% deposit by phone or check.*

- **"Installment payment plans"** → add a lead-in: *You can spread larger costs over several months, interest free.* (Also: the table's $600–$1,999.99 and $1,200–$2,399.99 ranges overlap — worth checking.)

- **"When conduit is required"** → retitle **"Do I need conduit?"** Reframe the numbered list as answers for the owner:
  - *LymeFiber follows the existing utilities to a structure.* → *If your power and phone lines come in underground, your fiber will too, so you'll need conduit.*
  - Item 3: *Without other utilities "above"…* → *Fiber on its own isn't strong enough to survive falling branches, so it can't run overhead alone. Customers who tried it ended up paying for repairs and then conduit anyway.* (Also fixes "brances".)
  - Item 6: keep the rule, but lead with what the reader can do: *If an old cable is in the conduit, you can use it to pull in a new string, and the fiber can then be pulled through.*

- **"Conduit specifications"**: add a line at the top: *If you or your contractor are installing conduit, here's what it needs:* Also fix "ouR" → "our", and "Conduit over 400 feet require" → "requires".

---

## Phone Service (`phone.md`)

Already strongly reader-focused (step-by-step, "you're all set"). Small tweaks:

- Now: *LymeFiber phone service carries your calls over our fiber network (VoIP) instead of old copper wires.*
- Suggest: *Your calls travel over fiber (VoIP) instead of old copper wires — clearer sound, with local and long-distance calling included.*

- Callout: *We're checking that your number now runs through our equipment…* → *It's just a check that your number has switched over correctly.*

---

## About (`about.md`)

The About page is where talking about the organization belongs, but it can still connect back to the reader.

- Now: *…who commit to putting our community first.*
- Suggest: *…so decisions are made by people who live here, with your interests in mind.*

- **"Our goals"**: same rewrite as on the home page ("What you can count on"). Also fix: *The cost of our service **is be** competitive* → "is competitive".

- Now: *We provide high-speed… to every reachable business and residence in our service area.* (this differs from the home page's "We aim to provide" — pick one wording for both pages).

---

## FAQ (`faq.md`)

- The FAQ currently starts with **"Our Goals"** and **"Who We Are"**, which aren't questions. Suggest turning it into actual questions a prospective subscriber asks, e.g.:
  - *Can I get LymeFiber at my address?*
  - *How fast is it, and what does it cost?*
  - *Do I have to sign a contract?*
  - *Can I keep my phone number?*
  - *What happens during a power outage?*
  - *Who runs LymeFiber?* (the current "Who We Are" content)
- Move the goals list to About/Home only, so it isn't repeated in three places.
- *…that actively handles our installations, repairs, billing, and customer support.* → *…who handle your installation, repairs, billing, and support calls.*

---

## Expanding to Orford & Hanover (`expansion.md`)

- Now: *LymeFiber was created to bring reliable high-speed internet to communities that have been underserved for years. Our network supports working from home…and we take pride in serving our neighbors with responsive, local support.*
- Suggest: *If you've been stuck with slow or unreliable internet, fiber is now available on many roads in Orford and Hanover. Work from home, stream, take classes, or see your doctor online — with responsive support from people nearby.*

- **"Why households choose LymeFiber"** → good heading. Make the bullets benefits:
  - *Symmetrical upload and download speeds* → *Upload as fast as you download — great for video calls*
  - *Locally built and operated* → *Owned by your neighbors, with local support*

- *LymeFiber has facilities in Hanover which cover portions of these roads:* → *In Hanover, service is available on parts of these roads:*

---

## 2026 Transition (`transition.md`)

This page is about a company change, so "we" is natural, but the reader mostly wants "what does this mean for me?"

- Lead with the answer: *Starting in December 2026, WCVT will handle your support, repairs, and billing. Your price, speed, and phone number stay the same.* Then the details.
- *Since the beginning, LymeFiber has always relied on an external partner to operate our network. Those external partners do the vast majority of the work…* → *LymeFiber has always used an outside partner for day-to-day operations. That partner is changing:*
- *We are confident that LymeFiber customers will be pleased with this change…* → *You should notice the same or better service.* (Or drop it; the WCVT description already makes the case.)
- **"What comes next"** → retitle **"What you'll need to do"** and lead each bullet with the action: *Re-enter your payment information in the new billing system*, *Save any voicemails you want to keep*, *Expect a brief outage — you'll get notice in advance and on the day.*
- Typo: *Your phone number will stay the same, if you have LymeFiber phone service,* (trailing comma).
- This page may be outdated soon — consider whether the "There is nothing you need to do right now" text still applies, since the Billing Portal page already tells November subscribers to act.

---

## Billing Portal (`billing-portal.md`)

- Now: *…you must enter new billing information into our new internet operator's system.*
- Suggest: *…you'll need to enter your payment information again in the new billing system.*

- Now: *Many of our neighbors love this option because it's one less thing on their monthly to-do list.*
- Suggest: *Set it once and your bill pays itself each month.*

- *We've got you covered.* → can simply be dropped; the next sentence already says what to do.

---

## Customer Support, Contact, 404

These are already short and action-oriented. Optional:

- **Contact Us** heading *LymeFiber Customer Service* → *Talk to a person*.
- **404** (`src/pages/404.astro`): *Sorry, we couldn't find that page. It may have moved when we updated our website.* → *That page isn't here. It may have moved when the site was updated — try one of these:*

---

# Redundant content

Several facts appear on two to five pages, and some copies have already drifted apart. When a price or policy changes, every copy has to be found and updated. Terms of Service was not reviewed.

## Repeated text

| Content | Where it appears | Notes |
| --- | --- | --- |
| **"What is LymeFiber"** intro ("community-centered project… 100 Mbps up to 1 Gbps… symmetrical… no data caps… from $72… phone from $25") | Home, About, FAQ ("Our Goals" intro) | Nearly word for word. Expansion has a fourth, looser version. |
| **The five goals** (Universal Coverage, Net Neutrality, Future-Proof, Competitive Pricing, Community Focus) | Home, About, FAQ | Already drifted: "We aim to provide" vs "We provide"; "our service area" vs "Lyme and portions of neighboring towns"; the "is be" typo is only on About. |
| **"Owned and governed by the local residents who built it… commit to putting our community first"** | About, Transition | Nearly verbatim. |
| **WCVT is the operating partner** | About, FAQ ("Who We Are"), Transition, Billing Portal | Each page explains it a little differently. |

## Phone service

| Content | Where it appears | Notes |
| --- | --- | --- |
| **Keeping your number** (don't cancel, Letter of Agency, account in good standing, 10+ days) | Plans ("Phone service"), Installation §5, Phone ("Good to know") | Inconsistent timing: "10 days or more" (Plans, Installation §5), "about 10 business days" (Installation §4), "up to 10 days" (Phone). |
| **What phone service includes** (unlimited local and long distance, voicemail, voicemail-to-email) | Plans residential bullets, Plans business bullets, Plans "Phone service" section, Installation §4, Phone intro | Voicemail is described three times on the Plans page alone. |
| **"Telephone user guides are emailed once your lines have been transferred"** | Plans, Installation §4 | Exact duplicate. |
| **Battery backup / power outages** | Installation §2, Phone ("Battery backup") | Each copy has something the other lacks: Installation says it won't power the router; Phone says it lasts about 8 hours. |

## Installation and connection

| Content | Where it appears | Notes |
| --- | --- | --- |
| **Installation fees** ($99 / $150, $75/hour beyond two hours) | Plans table and "Non-standard drops", Installation §2 | |
| **400-foot rule / $1 per extra foot** | Plans, Installation §2, Exterior (3 times: "Aerial drop", "Non-standard drops" list, "Underground connections" bullet) | Five copies in total. |
| **Symmetrical, no contracts, upgrade or downgrade any time by email** | Plans intro, Installation §3 | |
| **Contractor list PDF link** | Exterior, twice in back-to-back paragraphs | |

## Prices and contact info

| Content | Where it appears | Notes |
| --- | --- | --- |
| **Starting prices** ($72 internet, $25 phone) | Home, FAQ, Expansion (twice), home page card in `src/layouts/HomeLayout.astro`, Plans | Six places to update when prices change. |
| **Contact details** (phone, toll free, email) | Support "Contact us", Contact page, footer | Support also links to Contact "for office hours". |
| **Paying your bill** | Support "Pay your bill", Billing Portal page (`/about/billing/`) | Two pages for one task. Support links to the SmartHub login page; Billing Portal links to the SmartHub home page and the Pay Now page. |

## Suggested consolidation

Give each topic one home page, and have other pages link to it:

- **Goals, ownership and WCVT → About.** Home keeps a two-line intro and links there. Drop the FAQ's "Our Goals" section; "Who We Are" becomes a short answer linking to About.
- **Phone details, keeping your number, battery backup → Phone.** Plans keeps only the prices; Installation §4–5 become one sentence plus a link.
- **Fees → the Plans table. Drop rules → Exterior,** stated once. Installation summarizes and links to both.
- **Billing:** merge the two pages. Support says "Pay your bill" and links to the Billing Portal page.
- **Prices** are typed into page text. They could become `{{tokens}}` in Site Settings, like the phone numbers, so a price change happens in one place. That needs a small code change, since the tests check the list of allowed setting names.
