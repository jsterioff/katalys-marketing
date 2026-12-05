---
name: QuorumCivic
description: The nonpartisan public record of Congress, published as a public-information program.
colors:
  ground: "#FFFFFF"
  ink: "#111111"
  ink-2: "#3A3D44"
  ink-3: "#5B5F68"
  field: "#F2E3A6"
  rule: "#111111"
  rule-soft: "#C9CDD3"
  band: "#111111"
  band-ink: "#FFFFFF"
  band-ink-2: "#C9CCD2"
  ember: "#BE4700"
  ember-hover: "#9E3B00"
  on-ember: "#FFFFFF"
  spark: "#FF6200"
  sq-yea: "#111111"
  sq-nay: "#FFFFFF"
  sq-not-voting: "#6E737C"
  error: "#A1261B"
typography:
  wordmark:
    fontFamily: "Public Sans, system-ui, sans-serif"
    fontSize: "44px"
    fontWeight: 800
    lineHeight: 1
    letterSpacing: "-0.035em"
  display:
    fontFamily: "Public Sans, system-ui, sans-serif"
    fontSize: "clamp(34px, 3.4vw, 52px)"
    fontWeight: 800
    lineHeight: 1.04
    letterSpacing: "-0.03em"
  headline:
    fontFamily: "Public Sans, system-ui, sans-serif"
    fontSize: "34px"
    fontWeight: 800
    lineHeight: 1.1
    letterSpacing: "-0.025em"
  title:
    fontFamily: "Public Sans, system-ui, sans-serif"
    fontSize: "26px"
    fontWeight: 750
    lineHeight: 1.15
    letterSpacing: "-0.02em"
  figure:
    fontFamily: "Public Sans, system-ui, sans-serif"
    fontSize: "34px"
    fontWeight: 800
    lineHeight: 1
    letterSpacing: "-0.03em"
    fontFeature: "\"tnum\" 1"
  body:
    fontFamily: "Public Sans, system-ui, sans-serif"
    fontSize: "17px"
    fontWeight: 400
    lineHeight: 1.55
  dek:
    fontFamily: "Public Sans, system-ui, sans-serif"
    fontSize: "19px"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "Public Sans, system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 650
    lineHeight: 1
  meta:
    fontFamily: "Public Sans, system-ui, sans-serif"
    fontSize: "13.5px"
    fontWeight: 400
    lineHeight: 1.55
rounded:
  none: "0px"
  square: "1px"
  device: "34px"
spacing:
  gutter: "40px"
  gutter-compact: "24px"
  panel-top: "36px"
  section: "64px"
  board-gap: "3px"
components:
  button-primary:
    backgroundColor: "{colors.ember}"
    textColor: "{colors.on-ember}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    padding: "0 18px"
    height: "44px"
  button-primary-hover:
    backgroundColor: "{colors.ember-hover}"
  button-band-outline:
    backgroundColor: "transparent"
    textColor: "{colors.band-ink}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    padding: "0 18px"
    height: "44px"
  button-band-outline-hover:
    backgroundColor: "{colors.band-ink}"
    textColor: "{colors.band}"
  button-square:
    backgroundColor: "{colors.ground}"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    size: "44px"
  button-square-hover:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.ground}"
  input-zip:
    backgroundColor: "{colors.ground}"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    padding: "0 16px"
    height: "52px"
  title-band:
    backgroundColor: "{colors.band}"
    textColor: "{colors.band-ink}"
  roll-call-board:
    backgroundColor: "{colors.field}"
    rounded: "{rounded.none}"
    padding: "12px"
---

# Design System: QuorumCivic

Scope: every page on quorumcivic.app. `home.css` carries the system (tokens, Public Sans, the title band, the footer) and is loaded by all pages; the home page adds `home.js`. The long-form pages (`privacy.html`, `terms.html`, `account-deletion.html`, `support.html`, `govtrack.html`, `beta.html`) load `styles.css` after it, which only sets the reading column: a 56ch measure, a display-size page title over a full-width keyline, callouts on the `field` with a 2px ink top rule, tables with an ink header rule and soft row rules, and outlined store pairs (a lone action stays ember). Both stylesheets share one `?v=` tag in each page's `<head>`; bump it on every change to either.

## Overview

**Creative North Star: "The Public Record Program"**

QuorumCivic is set like a government public-information program: a black title band capped by a heavy rule, then a white ground divided by 1px black keylines into panels on a 5/12 + 7/12 grid. The record itself is the hero. Figures never float alone; each sits beside its source and as-of date. One plain grotesque (Public Sans, self-hosted variable) carries everything, pushed to heavy weights (750 to 800) with tight negative tracking for display and left at 400 for reading.

Density is that of a well-kept document: generous gutters (40px), flush-left text, keylines instead of boxes, and almost no ornament. Color is withheld so that what remains means something: one notice-yellow surface marks where the record itself is laid out, and one warm hue marks the visitor. Ember appears only where the visitor is personally involved: their own three members and the action that gets them there.

Light and dark modes follow `prefers-color-scheme`. Dark inverts the program to a near-black ground with gray keylines and a pure black band; ember brightens to the spark orange and keeps the same job.

**Key Characteristics:**
- Black title band with a ground hairline and heavy 8px black rule beneath it; the band returns as the closing bookend.
- 1px keylines (`rule`) divide panels; softer keylines (`rule-soft`) divide items within a panel.
- Square corners everywhere except the phone screenshots.
- Notice-yellow field (`field`) as the only tinted surface, behind the roll-call board, the post-lookup call to action and the long-form callouts, like a posted public notice.
- Ember is a rule, not an accent.
- Every figure travels with its source and date.

## Colors

A black-and-white public-information palette with one notice-yellow surface and a single rationed warm orange. Yellow is a surface, never text, a rule or a vote side.

### Primary
- **Ember** (`ember`): your own representative's square on the board, the marks beside your three members, the ZIP submit button and the store buttons. Darkens to **Ember Deep** (`ember-hover`) on hover. In dark mode it becomes the brighter spark orange with near-black text (`on-ember` flips to #0B0B0F).
- **Spark** (`spark`): the period after the wordmark, on the black band only. It is part of the logotype, not a UI color.

### Neutral
- **Ground** (`ground`): the page. Dark: #0E0F12.
- **Program Black** (`ink`, `rule`, `band`): text, primary keylines and the title band. Dark: ink #F2F3F5, rule #9A9EA7, band #000000.
- **Graphite** (`ink-2`): secondary text, deks, legends, captions.
- **Slate** (`ink-3`): metadata, sources, as-of dates, placeholders.
- **Notice Yellow** (`field`): the pale public-notice yellow behind the roll-call board, the zip-cta strip and the long-form callouts. Ink, ink-2 and ink-3 all clear AA on it, and the ember square keeps a 4:1 contrast against it. Dark: #332B10, a deep gold.
- **Soft Keyline** (`rule-soft`): dividers between members and feature columns.
- **Band Gray** (`band-ink-2`): secondary text on the band.
- **Vote squares** (`sq-yea` filled ink, `sq-nay` ground with 1.5px ink inset ring, `sq-not-voting` mid gray): the board's only vocabulary. Vote sides are distinguished by fill, never by party colors.
- **Error Red** (`error`): failed lookups and the inline ZIP validation text under the field, with no marker (an ember square always means your representative).

### Named Rules
**The Ember Rule.** Ember marks only the visitor's own three (board square, member marks) and conversion controls (ZIP submit, store download). It is never decoration, never a heading, never a chart series, never a link color. On desktop, where no platform is detected, the store links on the black band (header and closing) fall back to an outline so ember is not spent there.

**The No-Party-Colors Rule.** Votes are shown as filled, outlined and gray squares. Red and blue never encode party or side.

## Typography

**Display Font:** Public Sans (variable, 100 to 900, self-hosted woff2, with system-ui, sans-serif)
**Body Font:** Public Sans
**Label/Mono Font:** none; figures use tabular numerals from Public Sans.

**Character:** One civic grotesque, used like a government type program: heavy and tight for statements, plain and roomy for reading.

### Hierarchy
- **Wordmark** (800, 44px, 34px under 760px, -0.035em): the band only.
- **Display** (800, clamp 34px to 52px, 1.04, -0.03em): the finding headline, one per page. 27px on phones.
- **Headline** (800, 34px, 1.1, -0.025em): section heads (screenshots, what's inside, prose sections, closing). 28px under 760px.
- **Title** (750, 26px, 1.15, -0.02em): panel heads (board, your own three). Member names step down to 22px/750; feature heads to 19px/750.
- **Figure** (800, 34px, 1, tabular): the vote tally, with its label (12.5px, `ink-3`) beneath it. 24px on phones.
- **Body** (400, 17px, 1.55): running text, measures held at 46ch to 66ch.
- **Dek** (400, 19px, 1.5, `ink-2`): the finding's standfirst, max 46ch.
- **Label** (650, 15px to 16px): buttons and form labels (form label 17px/700).
- **Meta** (400, 13px to 14px, `ink-3`): sources, as-of dates, legends, privacy notes.

### Named Rules
**The Source-Line Rule.** Any figure or claim drawn from the record is followed by a meta line naming the source (linked) and the as-of date.

**The Sentence-Case Rule.** All type is sentence case with no tracked uppercase labels; hierarchy comes from weight and size.

## Layout

A 12-column public-information grid inside a 1440px container with 40px gutters (24px at 900px and below). The record row splits 5fr / 7fr (finding left, board right) with a 1px keyline between; prose sections reuse the same 5/7 split with the heading in the left column. Sections stack full width and are separated by 1px `rule` keylines, never by background bands, except the black title band and closing band.

Rhythm: panels pad 36px top / 40px bottom; major sections 60px to 64px vertical. Items inside a panel are divided by `rule-soft`. Your own three is an auto-fit row of members (min 260px) separated by soft keylines. What's inside is a four-column keylined index under a 2px ink rule, collapsing to two columns at 1100px and one at 760px.

Breakpoints: 1100px (board 30 columns, features 2-up), 900px (record stacks, gutter 24px), 760px (phone: band compresses, header store buttons hide in favor of the sticky bar, the board panel reorders so the ZIP field sits directly under the board), 380px (tighter ZIP button).

The roll-call board is a CSS grid of squares: 44 columns on desktop, 30 at tablet, 29 to 30 on phones, with a 3px gap (2px on phones). The Senate board runs 50 columns (20 on phones), max 760px.

## Elevation & Depth

Flat. Depth comes from keylines, the black band and the yellow field, never from shadow. The single exception is the phone screenshot frame, a dark device bezel with a soft drop shadow so the screenshots read as physical devices.

### Shadow Vocabulary
- **Device** (`box-shadow: 0 10px 24px -14px rgba(0, 0, 0, .5)`): phone screenshot frames only.

Ring shadows (`inset 0 0 0 1.5px`) are used as strokes, not elevation: nay squares and outlined band buttons. Empty member slots use a dashed `rule-soft` outline instead, so they never read as a Nay square.

### Named Rules
**The Keyline Rule.** Separate with a 1px line, not a box, a card or a shadow.

## Shapes

Square. Buttons, fields, panels, the board, member marks and feature columns all have 0 radius. Board squares carry a 1px radius only to soften antialiasing. The only rounded forms are the phone frames (34px outer, 26px screen), which depict hardware. The title band's signature is a stacked rule: a 3px ground hairline over an 8px black bar (2px over 5px on phones). Link arrows are drawn as rotated CSS borders, not glyphs.

## Components

### Buttons
Plain, square and loud only when they convert.
- **Shape:** square corners (0px), min height 44px (52px in the ZIP field and closing band).
- **Primary:** ember fill, `on-ember` text, 650 weight 15px to 16px, 0 18px padding (0 22px to 24px when larger).
- **Hover / Focus:** fill darkens to `ember-hover` over 200ms on `cubic-bezier(.16, 1, .3, 1)`; focus is a 2px ink outline offset 3px (band-ink on the band).
- **Band outline:** on desktop with no detected platform, header store links are transparent with a 1.5px `band-ink` inset ring, inverting to a solid band-ink fill on hover.
- **Square icon button:** 44px, ground fill, 1.5px ink border, inverts on hover; used for the screenshot strip's previous/next.
- **Text button:** inline underlined text in ink or `ink-2`, used for retry and change-ZIP actions.

### Inputs / Fields
- **Style:** the ZIP field is one unit: a 2px ink frame holding a 52px input (500, 19px, tabular, +0.04em tracking, ember caret) and the ember submit button flush on its right. Max 460px.
- **Focus:** the frame takes a 2px ink outline offset 3px; the input itself shows none.
- **Error:** a 14px/650 ink message prefixed by a 10px ember square. Network failures use `error` text.
- **Disabled:** button at 70% opacity with a progress cursor.

### Navigation
- **Band nav:** 15px/550 band-ink links with 12px padding, no underline until hover. Under 760px it wraps to its own row with short labels ("Bills", "Members").
- **Footer:** 14px `ink-2` links with 44px-tall hit areas; the current page is ink at 650. Social icons are 20px inline SVGs in 44px targets.
- **Sticky bar (phones):** ground bar with a 2px ink top rule, a one-line pitch and one ember store button, sliding up on a 350ms ease-out.

### Roll-Call Board (signature)
Every member of the House as one square on the `field`, inside a 1px `rule` frame with 12px padding, headed by the vote title, a one-line description and the tabular tally (yea, nay, not voting). A word legend sits below. When a ZIP resolves, the visitor's representative becomes an ember square with a 2px field gap and 2px ember ring; the rest of the chamber dims to 55% and the found square settles from 1.6x scale over 1.1s ("the lamp"). Reduced motion removes the animation. A source line with the Clerk roll-call link and as-of date closes the panel.

### Your Own Three
A keylined row of three members, each with a 16px square mark, 22px/750 name and `ink-3` seat line. Idle state: hollow marks (1.5px `ink-3` ring) and gray names. Resolved: ember marks, linked names and each member's vote on the board's bill. A `field` strip below offers the app download.

### Feature Index
Four keylined columns under a 2px ink rule: 19px/750 head, 15.5px `ink-2` body. An index, not cards.

## Do's and Don'ts

### Do:
- **Do** separate content with 1px keylines (`rule` between panels, `rule-soft` within them).
- **Do** keep every corner square except depicted hardware.
- **Do** pair every figure with its source and as-of date in a meta line.
- **Do** reserve ember for the visitor's own three and conversion controls, per the Ember Rule.
- **Do** set display type in Public Sans at 750 to 800 with negative tracking, and reading text at 400, 17px, 1.55.
- **Do** define colors as the `:root` custom properties and redefine them under `prefers-color-scheme: dark`.
- **Do** use tabular numerals for tallies and ZIP entry.

### Don't:
- **Don't** use red and blue (or any party colors) to encode votes or members.
- **Don't** use cards, drop shadows or rounded containers for content; the device frame is the only shadow.
- **Don't** use ember for headings, links, icons, charts or decoration.
- **Don't** add uppercase tracked labels or kickers above headings.
- **Don't** introduce a second typeface.
- **Don't** put tokens, band or footer rules in `styles.css`; they live in `home.css` so every page stays in step.
