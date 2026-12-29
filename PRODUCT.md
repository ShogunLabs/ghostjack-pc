# Product

<!-- impeccable:product-schema 1 -->

The GhostJack website at https://shogunlabs.github.io/ghostjack-pc/. Written 2026-12-27 from the owner's answers and the GhostJack repository (ShogunLabs/ghostjack). The apps themselves are described in that repository's PRODUCT.md.

## Platform

web

## Users

People with a Windows PC and an Android phone who want the PC's sound on the phone (its headphones or speaker) without a cable. They arrive from a store listing, a search or a shared link, and decide in a minute whether to install both apps.

## Product Purpose

The site gets a visitor to install the two halves of GhostJack: the free Windows app and the Android app, offered side by side as equal downloads (owner, 2026-12-27). It also explains how pairing works, what Free and Premium include, and hosts the pages the apps and payments link to: `pair/` (opens a pairing link in the app), `premium/` (the Dodo Payments return page), `terms/` and `refunds/`.

## Positioning

"Keep the wire. Lose the distance." The PC's sound goes straight to the phone over Wi-Fi or USB, encrypted end to end, with no account and, at home, no server in between. Premium adds listening away from home, through GhostJack's relay, which cannot open the sound (since 2026-12-29; no router setup, up to 4 hours a day for each licence).

## Operating Context

- First use: install the Windows app, click Start Streaming, click "Pair a phone", scan the QR code inside the Android app, press play on the PC.
- The Windows installer is an unsigned MSI, so SmartScreen warns; the site says how to proceed and how to check the SHA-256.
- Downloads: Windows MSI and Android APK are GitHub release assets on ShogunLabs/ghostjack-pc (v1.0). A PhonePe store listing is planned.

## Capabilities and Constraints

- Windows 10 and 11 (64-bit) to Android only. No Mac, Linux or iPhone.
- Four delay modes on the phone: Ultra, Low, Balanced, HQ. Pairing by QR code or link. Encrypted streaming. The phone also controls the PC's media and volume.
- Free: the whole streaming product, no ads (the 1.0 Android build shows none; owner, 2026-12-27). Premium: a one-time purchase in the Android app, ₹199 in India and US$3.99 elsewhere, through Dodo Payments (reseller and merchant of record), by UPI or card. One licence is active on one phone at a time. No subscription.
- Premium features: several phones at once, PC and phone playing together, listening away from home, mixer (per-app streaming, volume and mute), equalizer, loudness normalization and master gain, custom buffer and codec choice, choosing which media app the buttons control.
- The `pair/` and `premium/` pages run JavaScript the apps depend on; their behaviour must not change.
- Static site on GitHub Pages; no build step today.

## Brand Commitments

- Name GhostJack, publisher ShogunLabs, line "Keep the wire. Lose the distance.", the headphone-and-waveform icon (`assets/icon.png`).
- Accent colour is GhostJack teal (#00D4AA), as in the apps (owner, 2026-12-27).
- Binding reference for the site's look and motion: blood-lang.org, its theme and animations (owner, 2026-12-27), rendered in GhostJack's teal. None of its assets, wordmark or text may be used.
- Credit: "Based on lan-audio by MengBad (MIT)" with links to its repository and licence stays on the site.
- Contact: reachoutneerajkumar@gmail.com. Privacy policy: https://shogunlabs.github.io/ghostjack-privacy/.
- Voice: plain, short sentences.

## Evidence on Hand

- Real app screenshots: `assets/phone-play.png`, `assets/phone-settings-free.png`, `assets/phone-settings-premium.png`, `assets/desktop.png` (older design; the Android app was redesigned on 2026-12-26).
- Measured on one home network (vivo I2011, 2026-12-26/27): network round trip 3 to 7 ms; buffer about 56 to 84 ms in Ultra, 80 to 120 ms in HQ, 56 to 100 ms in Balanced.
- No testimonials, user counts, ratings or press exist. Do not invent them.

## Product Principles

1. Two downloads, equal weight: the product is both apps.
2. Show the mechanism, never a mood: sound leaving the PC and arriving at the phone.
3. Numbers on the site are real measurements, labelled with where they came from.
4. Free is the whole product; Premium is listed plainly with its price.
5. Say the limits: Windows to Android only, unsigned installer, away-from-home listening needs the PC on, has a daily limit and arrives later than at home.

## Accessibility & Inclusion

- Body text at 4.5:1 or better on the dark ground. Every animation honours `prefers-reduced-motion` and never hides content. Interactive demos are keyboard reachable with visible focus.
