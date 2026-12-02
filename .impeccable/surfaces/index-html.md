---
version: 1
slug: "index-html"
primary_target: "index.html"
related_targets: []
---

# Home page (index.html)

Mode: Persuade. Audience: citizens and educators from social, search or a shared record. Success: an app install or a visit to the full record on share.quorumcivic.app. Proof: a real roll call with source and as-of date; no invented ratings, users or press. Untouched: "Hidden in plain sight", the About section, JSON-LD, analytics tags, store links with their attribution tokens, the finding feed and ZIP API behavior. Anti-goals: news/exposé, finance/trading, partisan red-vs-blue, startup template.

Open decision: the board reads a committed snapshot (data/roll-call.json, scripts/snapshot_roll_call.py) until a CORS-open roll-call endpoint exists on share.quorumcivic.app.

## Direction contract

THESIS: Congress published as a public-information program, and the record itself is the hero: the latest House passage vote drawn as one square per member, where your own representative lights up. It refuses the centered pitch over a row of feature cards.

OWN-WORLD: White ground, black title band, 1px black keylines dividing numbered panels, cool gray #D9DCE1 fields, one plain grotesque at heavy display weights, figures always paired with source and date. Ember is a rule, not an accent: only your three and the primary action. Dark mode inverts to near-black ground with light keylines; ember stays the rule.

STORY: The visitor sees what the House just passed and how every member voted, enters a ZIP, finds their representative lit on the board and their two senators below, and understands they can follow these three in the app or read the full record.

FIRST VIEWPORT: Black band: wordmark, "the nonpartisan public record of the 119th Congress", as-of date, one platform store button. Under it, panel 1 (5/12): this week's finding with its figures and "Read the full record". Panel 2 (7/12): the roll-call board with tally, legend in words, and the ZIP field directly under the board as the primary action. Panel 3 starts at the fold: your own three.

FORM: Public Record Program (Unigrid-style public-information grid) with the Roll-Call Board as its signature panel; list position 3, fused at the user's request with position 1. seed:081c78ab80e7a931

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
