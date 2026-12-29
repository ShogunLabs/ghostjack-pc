---
version: 1
slug: "index-html"
primary_target: "index.html"
related_targets: ["terms/index.html","refunds/index.html"]
---

# Surface brief: GhostJack home page (index.html)

Scope: the home page at the site root. The `terms/` and `refunds/` pages take the same world (header, footer, type, colour) with their text unchanged. `pair/` and `premium/` keep their scripts and behaviour exactly; only their styling may join the world.
Mode: Persuade.
Audience and job: Windows + Android owners deciding in about a minute whether to install both apps.
Primary actions: two equal downloads, side by side: Windows app (GhostJack-1.0.1-x64.msi) and Android app (GhostJack-1.0.1.apk), both on https://github.com/ShogunLabs/ghostjack-pc/releases/tag/v1.0.1.
Proof: real measurements only (round trip 3 to 7 ms; buffer by mode: Ultra 56 to 84 ms, Balanced 56 to 100 ms, HQ 80 to 120 ms; Low 64 to 148 ms with occasional dropouts on 2.4 GHz), labelled "measured on one home Wi-Fi network, vivo I2011, Dec 2026". Real app screenshots in assets/. No testimonials, counts or ratings.
Constraints: Android app is free with no ads (owner, 2026-12-27). Premium one-time ₹199 India / US$3.99 elsewhere via Dodo Payments. Listening away from home is Premium, through the relay, without router setup. Unsigned MSI: SmartScreen steps and SHA-256 check stay. Credit "Based on lan-audio by MengBad (MIT)" with repo and licence links stays in the footer. Static HTML/CSS/JS on GitHub Pages, no build step.

## Direction contract

THESIS: The page dramatizes the product's one mechanism: the wire between a PC and a phone dissolves into packets of sound that still arrive on time. It refuses the category default of a hero headline over a laptop mockup and feature cards.

OWN-WORLD: Near-black ground with a faint dot grain; white and grey monospace text in lowercase sentences; GhostJack teal (#00D4AA) as the only accent, used as highlighter tags on key words, active tabs, live readouts and the cable's signal; drawings are 1-bit dithered (ordered Bayer dots) PC, phone, patch cable and jacks, drawn on canvas; labels hang off drawings on thin leader lines; numbers roll digit by digit; hatched bars show measured ranges.

STORY: The visitor sees the PC and phone joined, watches the cable let go and the sound keep flowing, understands it is local, encrypted and fast (measured), sees pairing is three steps, sees Free is the whole product and Premium is one payment, and downloads both apps.

FIRST VIEWPORT: Left column: GhostJack mark and wordmark, a two-line lowercase thesis with teal highlighter tags ("keep the wire. lose the distance."), and the two equal download buttons with version, size and platform under each. Right two thirds: the dithered PC and phone joined by a patch cable; on load the cable unplugs and dissolves into a stream of teal packets travelling PC to phone, with a live-looking rolling readout labelled as measured.

FORM: grounded candidate 5 of 7, "studio patch bay / signal-flow schematic", raised by the drum-machine challenger's discipline: every animation on the page runs on one shared 20 ms packet clock. seed:5e8676fcad9e2082

FINISH: "unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance"
