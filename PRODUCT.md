# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Mixed audiences, all of whom count:

- **Citizens** arriving from social, search, a shared record link, or a search for an alternative (e.g. GovTrack). They want to know what Congress, and their own members, are actually doing.
- **Educators** (and by extension students, press and researchers) who need records they can cite and teach from.

Success on the marketing site is either an app install (iOS or Android) or a visit to the citable web record (`share.quorumcivic.app`). Neither is a failure path for the other.

## Product Purpose

QuorumCivic is a free, nonpartisan iOS and Android app that turns the congressional record into plain English: bills with plain-English analysis, roll-call votes, and member records, with the money (campaign finance, lobbying, trades, contracts) shown beside the record it coincides with. It exists to show what is "hidden in plain sight" in public government records. It reports the record and does not tell anyone how to vote.

## Positioning

- A nonpartisan public-information app that happens to connect financial data to legislative actions, not a finance app with civic data. "Nonpartisan" appears explicitly in identity copy.
- Record first, money as the accountability kicker ("every bill, every vote, every dollar").
- Every fact traces to a named public government source; there is no proprietary or non-public data. Each web record page states its source, time window, limits, an as-of date and a way to report an error.
- Personal entry point: enter a ZIP to find your one representative and two senators.

## Operating Context

- The app is the product; this site is its marketing and legal surface (static HTML/CSS/JS on GitHub Pages, no server-side redirects).
- Citable public web records live at `share.quorumcivic.app` (bills, members, shared findings), and the home page pulls a live "top story" finding and the ZIP district lookup from that domain.
- Official social accounts: YouTube, Instagram (@whatcongressdid), Bluesky, Facebook (listed in `llms.txt`).
- The parent company, The Katalys Group LLC, is a footer credit, not the brand: products lead, the studio is "made by".

## Capabilities and Constraints

- **Data scope today:** the 119th Congress only (2025 to 2027), for bills and votes. Support for the 120th Congress (from January 2027) is being built now. Copy describes scope as a starting point that grows as new Congresses convene; earlier sessions are not promised (backfill only if funded). Always "119th Congress", never "119th session". `llms.txt` currently overstates vote coverage (claims 115th onward) and needs correcting.
- **ZIP lookup:** in the app, the ZIP is kept on device. On the website, the ZIP is sent to `share.quorumcivic.app` only to resolve the district, and is never stored or logged. Copy must not claim the web lookup happens on the device.
- **Pricing:** free to download and use, including full lookup and unlimited reads of published analyses, with a limited number of new AI analyses per month. Optional "Quorum Supporter" subscription: $3.99/month or $34.99/year.
- **Partial coverage:** Michigan state legislature only among states; the app says so.
- **Legal pages** (`privacy.html`, `terms.html`, `account-deletion.html`) mirror the app's legal documents verbatim and are not reworded as design copy.

## Brand Commitments

- Name: **QuorumCivic**, one word, everywhere.
- Signature phrase "Hidden in plain sight" stays.
- Marketing copy uses no em dashes (legal pages excepted).
- Never reintroduce markets, trading, predictions or the product's pre-launch origin into public copy. It must not read as a brokerage, trading tool, prediction market, partisan scorecard or news aggregator.
- Findings are correlative observations from public records, never accusations; nothing is financial, legal or tax advice.

## Evidence on Hand

- Seven real app screenshots in `images/` (used in the home page strip), with specific alt text.
- Live 119th Congress figures from the app (shown in the screenshots): 18,476 bills introduced, 104 became law, 1,535 roll calls.
- Live findings and record pages on `share.quorumcivic.app`.
- 15 named government data sources (listed in `llms.txt`).
- **Not on hand:** testimonials, user counts, app-store ratings, press coverage. Do not fabricate any of these.

## Product Principles

1. The record leads; money is context beside it, never the headline.
2. Show, don't assert: a real record, number or source beats a claim about one.
3. Neutral in voice and in visuals: nothing that reads as partisan, exposé or alarm.
4. Personal before general: "your own three" is the way in.
5. Every claim the site makes about the product or its data must be literally true today.
