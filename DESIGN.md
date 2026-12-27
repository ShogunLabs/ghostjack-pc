---
name: GhostJack
description: Keep the wire. Lose the distance. A signal-flow schematic for a PC-to-phone audio link.
colors:
  ground: "#0a0b0b"
  raise: "#111413"
  ink: "#e9ecea"
  dim: "#a3aaa7"
  mute: "#8a918e"
  line: "#232827"
  line-strong: "#353b39"
  signal-teal: "#00d4aa"
  on-teal: "#021d17"
  canvas-ink: "#d4dad7"
typography:
  wordmark:
    fontFamily: "DM Mono, ui-monospace, Cascadia Mono, Consolas, monospace"
    fontSize: "clamp(34px, 4.2vw, 54px)"
    fontWeight: 500
    lineHeight: 1
    letterSpacing: "-0.045em"
  thesis:
    fontFamily: "DM Mono, ui-monospace, Cascadia Mono, Consolas, monospace"
    fontSize: "clamp(21px, 2.1vw, 27px)"
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: "-0.02em"
  readout:
    fontFamily: "DM Mono, ui-monospace, Cascadia Mono, Consolas, monospace"
    fontSize: "clamp(28px, 3.4vw, 44px)"
    fontWeight: 400
    lineHeight: 1.1
    letterSpacing: "-0.03em"
    fontFeature: "\"tnum\""
  doc-title:
    fontFamily: "DM Mono, ui-monospace, Cascadia Mono, Consolas, monospace"
    fontSize: "clamp(26px, 4vw, 34px)"
    fontWeight: 500
    lineHeight: 1.15
    letterSpacing: "-0.03em"
  rail-heading:
    fontFamily: "DM Mono, ui-monospace, Cascadia Mono, Consolas, monospace"
    fontSize: "clamp(18px, 1.7vw, 22px)"
    fontWeight: 500
    lineHeight: 1.3
    letterSpacing: "-0.02em"
  body:
    fontFamily: "DM Mono, ui-monospace, Cascadia Mono, Consolas, monospace"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.65
    fontFeature: "\"tnum\""
  small:
    fontFamily: "DM Mono, ui-monospace, Cascadia Mono, Consolas, monospace"
    fontSize: "13px"
    fontWeight: 400
    lineHeight: 1.65
  label:
    fontFamily: "DM Mono, ui-monospace, Cascadia Mono, Consolas, monospace"
    fontSize: "12px"
    fontWeight: 400
    lineHeight: 1.4
rounded:
  none: "0px"
spacing:
  gutter: "32px"
  gutter-mobile: "18px"
  section: "96px"
  section-mobile: "64px"
  rail-gap: "56px"
  row: "16px"
  panel: "26px 28px"
components:
  button-primary:
    backgroundColor: "{colors.signal-teal}"
    textColor: "{colors.on-teal}"
    rounded: "{rounded.none}"
    padding: "10px 18px"
    height: "46px"
  button-primary-hover:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.on-teal}"
  button-ghost:
    backgroundColor: "transparent"
    textColor: "{colors.signal-teal}"
    rounded: "{rounded.none}"
    padding: "10px 18px"
    height: "46px"
  button-ghost-hover:
    textColor: "{colors.ink}"
  highlighter-tag:
    backgroundColor: "{colors.signal-teal}"
    textColor: "{colors.on-teal}"
    padding: "0 0.28em"
  nav-download:
    backgroundColor: "{colors.signal-teal}"
    textColor: "{colors.on-teal}"
    padding: "3px 10px"
  tab:
    textColor: "{colors.mute}"
    typography: "{typography.small}"
    padding: "4px 0 7px"
  tab-active:
    textColor: "{colors.ink}"
  panel:
    backgroundColor: "transparent"
    rounded: "{rounded.none}"
    padding: "{spacing.panel}"
  card-raised:
    backgroundColor: "{colors.raise}"
    rounded: "{rounded.none}"
    padding: "24px"
---

# Design System: GhostJack

## Overview

**Creative North Star: "The Patch Bay"**

The site is a studio signal-flow schematic drawn on a dark bench. A Windows PC and an Android phone sit on the page as 1-bit dithered drawings; a patch cable joins them, lets go, and the sound keeps arriving as teal packets. Everything else on the page reads like the labelling on that bench: one monospace face, lowercase sentences, thin rules, leader lines, hatched ranges, and one colour reserved for signal.

The ground is near-black with a faint 4px dot grain, so the page has the texture of a printed panel rather than a flat screen. Text is white and two greys. Teal is the only accent and it always means "signal": the words that carry the promise, the live readout, the active control, the packets on the wire. Nothing is rounded, nothing floats on a shadow, and every moving thing runs on one shared 20 ms packet clock, the product's own unit of time.

The page refuses the category default: no hero headline over a laptop mockup, no feature-card grid, no gradients, no glow, no testimonials, counts or ratings. Proof is measured numbers with their measurement label, and real app screenshots.

### Motion Grammar

Every moving thing on the home page runs on one 20 ms packet clock (`--tick: 20ms` in CSS; `TICK = 20` in script). Script motion advances only on whole ticks. CSS durations are multiples of the tick (120 to 240 ms); anything that changes position, size or reveal is stepped with `steps()` so it moves in visible ticks, while colour hovers (links, buttons) cross-fade over 6 to 8 ticks. The clock stops when nothing in view is busy, pauses for elements off screen (IntersectionObserver, 40px margin) and for a hidden tab. With `prefers-reduced-motion: reduce`, all CSS animation and transition is removed and every scripted piece renders its final state: tags already drawn, the hero already let go, readouts at their values, the route diagram frozen.

**Key Characteristics:**
- One face (DM Mono 400/500), lowercase sentences, proper nouns kept (Windows, Android, GhostJack, Premium, Wi-Fi, USB).
- Near-black ground with a 4px dot grain; ink, dim and mute greys; teal only for signal.
- Left rail plus demo column for every home section.
- 1-bit ordered-dither drawings on canvas: grey paint, then an 8x8 Bayer threshold.
- Square corners, 1px rules, no shadows.
- One 20 ms clock; CSS timings are multiples of it and movement is stepped.

## Colors

A dark bench lit by one teal signal lamp: neutrals carry all text and structure, teal carries only what is live or essential.

### Primary
- **Signal Teal** (#00d4aa): highlighter tags on key words, primary and download buttons, the active tab underline, the active step number, live readout bars and measured-range hatching for the selected mode, the round-trip bar, list markers, focus rings, selection, and in drawings the sound itself (packets, the waveform on the PC screen, the phone's level bars).
- **On Teal** (#021d17): text set on teal (buttons, tags, the skip link, selection). Never used as a surface.

### Neutral
- **Ground** (#0a0b0b): the page. Carries a radial dot grain of ink at 4.5% opacity on a 4px grid. The sticky bar uses the same ground at 92% opacity.
- **Raise** (#111413): the one lifted surface, used only for the single card on the pair and premium utility pages.
- **Ink** (#e9ecea): headings, row keys, readout numerals, the active tab label, hover state of primary buttons.
- **Dim** (#a3aaa7): running text, rail descriptions, nav links, row values, document body.
- **Mute** (#8a918e): notes, inactive tabs, axis labels, captions, inactive step numbers.
- **Line** (#232827): section dividers, row rules, panel borders, dashed track centre.
- **Line Strong** (#353b39): ghost-button border, screenshot frame, hatching of non-selected ranges, axis rule, link underlines, tab rails.
- **Canvas Ink** (#d4dad7): the lit pixels of dithered hardware and leader lines on canvas, a step below Ink so the drawings sit behind the text.

### Named Rules
**The One Lamp Rule.** Teal is the only hue on the site and it marks signal or the one action that matters; if an element is neither live, selected, focused nor the primary action, it is not teal.

**The Sound Is Teal Rule.** In drawings, hardware and leader lines are Canvas Ink and only the sound (packets, waveforms, level bars, the cable as it dissolves) is teal.

## Typography

**Only Font:** DM Mono (400 and 500, self-hosted woff2, OFL), falling back to ui-monospace, Cascadia Mono, Consolas, monospace. The whole site is one monospace face in two weights; hierarchy comes from size, weight 500, tracking and grey value, never from a second family. Numerals are tabular everywhere (`font-variant-numeric: tabular-nums` on body).

### Hierarchy
- **Wordmark** (500, clamp(34px, 4.2vw, 54px), line-height 1, -0.045em): the GhostJack mark and name in the hero only.
- **Thesis** (400, clamp(21px, 2.1vw, 27px), 1.5, -0.02em): the two-line lowercase promise, with its key words in highlighter tags.
- **Readout** (400, clamp(28px, 3.4vw, 44px), 1.1, -0.03em, tabular): measured numbers; the hero readout uses clamp(22px, 2.2vw, 28px). Prices use the same voice at clamp(30px, 3.2vw, 40px).
- **Document Title** (500, clamp(26px, 4vw, 34px), 1.15, -0.03em): h1 on terms, refunds, pair and premium.
- **Rail Heading** (500, clamp(18px, 1.7vw, 22px), 1.3, -0.02em): each home section's name in the left rail.
- **Body** (400, 15px, 1.65): running text; paragraphs cap at 68ch in questions, 64ch in route text, 760px pages for documents.
- **Small** (400, 13 to 13.5px, 1.65): rail descriptions, nav, tabs, meter rows, footer. Plan and download headings sit at 15px/500.
- **Label** (12px, 1.4; notes 12.5px; axis 11px): leader-line labels, captions, checksums, measurement notes.

### Named Rules
**The Lowercase Sentence Rule.** Copy is written in lowercase sentences, but proper nouns, product names, units and file names keep their real case (Windows, Android, Premium, Wi-Fi, TCP 39991, GhostJack-1.0.1-x64.msi). Never set text in all caps.

**The Measured Label Rule.** Every measured number travels with its label, "measured on one home Wi-Fi network, vivo I2011, Dec 2026", in the same view as the number.

## Layout

- **Container:** `.wrap` max-width 1240px, 32px side padding (18px at 720px and below). Document pages use a 760px column with 56px 32px 80px padding.
- **Section grammar:** each home section is a full-width band with a 1px Line top border and 96px vertical padding (64px at 860px and below). Inside, a two-column grid `minmax(200px, 1fr) 3fr` with a 56px column gap: the left rail holds the section name and one or two lines of Dim text (max 30ch); the right column holds the demo, readout or list. Below 860px the rail stacks above the demo.
- **Hero:** `minmax(340px, 1fr) 1.9fr`, 40px gap: pitch column left, dithered stage right (aspect 16 / 10.5; 1 / 1.02 below 980px, where the columns stack).
- **Rows:** label/value rows on a `minmax(160px, 1fr) 2fr` grid, 16px vertical padding, Line rules between; single column below 640px.
- **Paired panels:** pricing and download are two equal columns inside a 1px Line border, divided by a 1px Line rule, 26px 28px padding; they stack below 760px.
- **Breakpoints in use:** 420, 640, 720, 760, 860, 980px.

## Elevation & Depth

Flat. There are no shadows and no blur. Depth comes from three things only: the dot grain on the ground, 1px rules in two strengths (Line, Line Strong), and the single Raise surface on utility-page cards. The sticky top bar separates by a Line bottom border over 92% ground, not by shadow.

**Shadow Vocabulary:** none for elevation. The one `box-shadow` in the build (`0 0 0 100vmax rgba(10,11,11,.55)` on the pairing spotlight) is a scrim that dims a screenshot around the highlighted area, not a lift.

### Named Rules
**The Bench Is Flat Rule.** Nothing floats. Separate with a 1px rule or a step in grey, never with a shadow, glow or gradient surface.

## Shapes

Every corner is square (0px radius): buttons, tags, panels, screenshots, cards. Borders are 1px; the only 2px strokes are the focus outline, the tab underline and the pairing spotlight. Recurring forms:
- **Highlighter tag:** a teal block behind a word, 0.28em side padding, cloned across line breaks.
- **Hatched range:** a bar filled with a -45deg hatch (2px stroke, 5px period) with a 1px border; Line Strong when idle, teal when selected; the round-trip bar is solid teal.
- **Hatched square marker:** an 8px hatched teal square with a teal border, used as the bullet in plan lists.
- **Leader line:** a dotted 1-pixel line from a drawing to its label, drawn on the canvas in Canvas Ink; labels are 12px Dim with an Ink bold first line.
- **Plus/minus toggle:** two 12x2px bars in `summary`, the vertical one rotating flat when open.

## Components

### Buttons
Solid signal, no softness. Primary: Signal Teal fill and border, On Teal text, DM Mono 500 15px, min-height 46px, 10px 18px padding, square. Hover swaps the fill and border to Ink with On Teal text; an inline down-arrow SVG nudges 2px down in 4 steps. Active drops 1px. Ghost: transparent with a Line Strong border and teal text; hover turns text and border Ink. Focus is the global 2px teal outline at 3px offset. The two hero downloads are equal-width side by side with a Mute note (type, size, platform) under each.

### Navigation
A 52px sticky bar: mark and wordmark left (500), Dim 13px links right with 22px gaps, hover teal. The download link is a small teal block (3px 10px). Optional links hide at 720px and below.

### Highlighter Tags
`mark` / `.tag`: teal block, On Teal text. With JavaScript the thesis tags first sit as teal words on the ground, then a copy is uncovered left to right in 10 stepped ticks, like a pen stroke. Used for the thesis key words and for "premium" and "beta" flags in running text.

### Tabs
Lowercase 13px labels with 20px gaps, Mute; each sits on a 2px Line Strong rail. The selected tab turns Ink and its rail turns teal, drawn left to right in 10 stepped ticks. Used for the delay-mode meter and the three routes.

### Mode Meter (signature)
Rows of mode name (Mute, Ink when selected) beside a 16px track on a 0 to 160 ms axis: a dashed Line centre, ranges as hatched bars, the selected range in teal hatch wiped in over 12 steps, the round trip as a solid teal bar. Above it, a large rolling readout of the selected range and a Dim sentence of what it means, with the measured label beside the section.

### Dithered Stage (signature)
Canvas drawings of the PC, phone, cable, jacks and router, rendered at half resolution with pixelated scaling. Hardware is painted in greys, then thresholded once through an 8x8 Bayer matrix into Canvas Ink pixels; devices "develop in" by raising the threshold level. Sound is teal. HTML labels hang off leader lines and fade in over 6 steps. A text "plug it back in" control replays the hero.

### Rolling Digits
Readout numerals roll per digit column (1.2em tall, overflow hidden), driven by the packet clock; a visually hidden copy carries the final value for assistive tech.

### Rows and Questions
Rows: Ink 500 key, Dim value, Line rules. Questions: `details` with Line rules, 500 summary, plus/minus toggle that turns teal on hover, Dim answer up to 68ch.

### Panels
Pricing and download panels: two equal columns in a 1px Line border, no fill. Plan headings 15px/500, prices in the readout voice with a 13px Dim currency note, lists ruled with Line and bulleted with the hatched square marker. Download panels add a checksum block: 12px Dim hash and a small ghost "copy" button that fills teal on success.

### Pairing Steps
A numbered list of buttons beside a framed screenshot (1px Line Strong). The selected step's number becomes a teal block; a 2px teal spotlight with a dimming scrim moves over the screenshot in 10 steps.

## Do's and Don'ts

### Do:
- **Do** keep teal (#00d4aa) to signal: highlighter tags, the primary action, the selected control, live readouts and sound in drawings.
- **Do** set every word in DM Mono, in lowercase sentences that keep proper nouns, units and file names in their real case.
- **Do** build each home section as a left rail (name plus one or two Dim lines, max 30ch) beside a demo column, separated by a 1px Line top border and 96px padding.
- **Do** draw hardware as grey paint thresholded through the 8x8 Bayer matrix, in Canvas Ink, with labels on leader lines.
- **Do** show measured ranges as hatched bars on one shared axis, and put "measured on one home Wi-Fi network, vivo I2011, Dec 2026" in the same view as any measured number.
- **Do** time motion in 20 ms ticks, step any movement with `steps()`, pause off screen and in hidden tabs, and render the final state under reduced motion.
- **Do** give every interactive element the 2px teal focus outline at 3px offset, and keep text contrast at Mute (#8a918e) or brighter on the ground.

### Don't:
- **Don't** add a second accent colour, a gradient surface, a glow or a drop shadow.
- **Don't** round corners; every shape is square.
- **Don't** add a second font family, set text in all caps, or add small uppercase labels above headings.
- **Don't** use teal for hardware outlines or leader lines; in drawings, teal is the sound.
- **Don't** run an animation on its own timer or with free easing on position; join the packet clock.
- **Don't** show a speed or delay figure without its measurement label, and never invent counts, ratings or testimonials.
- **Don't** use smooth photographic or vector illustration for hardware; drawings are 1-bit dithered.
