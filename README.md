# Decimal Detent Atelier

Original fictional numeric proof studio with an actual native number input, editable min/max/step, actual validity and FormData receipt, independent mathematical detent grid and an engraved-style applied SVG scale.

![Original decimal proof](site/art/cover.svg)

## Contents
- [Four proofs](#four-proofs)
- [Run locally](#run-locally)
- [Native number contract](#native-number-contract)
- [Independent grid](#independent-grid)
- [Draft and applied state](#draft-and-applied-state)
- [Verification](#verification)
- [Provenance and scope](#provenance-and-scope)

## Four proofs

Six canonical routes and a custom 404 organize a fictional graphic design archive. Four original vector plates link to genuine initial native number states.

| Study | Min | Max | Step | Reading |
|---|---:|---:|---:|---:|
| Quarter | 0 | 1 | 0.25 | 0.5 |
| Offset | 0.1 | 1 | 0.25 | 0.6 |
| Coarse | 0.2 | 1.5 | 0.5 | 1.2 |
| Fine | 0 | 2 | 0.1 | 1.3 |

These are symbolic decimal values, not real calibration or physical readings.

## Run locally

Static runtime is dependency free. Serve site/ over HTTP or use the fixture's project-subpath server.

```sh
npm test
npm install --no-save --no-package-lock --ignore-scripts --no-audit --no-fund playwright@1.62.1
CHROMIUM_PATH=/path/to/chrome npm run test:browser
```

## Native number contract

Configuration uses three native select inputs for minimum (0,0.1,0.2), maximum (1,1.5,2), step (0.1,0.25,0.5). The real required number input receives those min/max/step attributes. Keyboard ArrowUp and ArrowDown adjust native steps. The displayed native valueAsNumber, checkValidity and actual flags come directly from the element. FormData(form) is created locally and its reading entry displayed as the actual string, including invalid or empty draft values.

With a min attribute the native step base is the minimum. The 0.1 base with 0.25 step produces eligible 0.1,0.35,0.6,0.85, not 0,0.25,0.5,0.75,1. The maximum 1 is within range but not a valid detent for this grid.

## Independent grid

Configuration is held in integer hundredths. Eligible points are min+k×step for integer k≥0; last is ≤ max. Only values at cent resolution, within a floating representation tolerance of 1e−8 of one hundredth, can be valid in the model. Nearest compares the finite input in native number units against each consecutive pair's decimal midpoint, rather than multiplying the input by 100 before deciding a tie. This chooses the higher eligible point on equality; for example, 0.575 between 0.45 and 0.70 selects 0.70 even though multiplication by 100 may place the binary approximation below 57.5. Native validity must also pass; the model is deliberately bounded and not a general HTML number parser.

Actual SVG ticks use x=20+(c−min)×360/(max−min) in a 400×110 viewbox. Applied pointer uses the exact same map. Tick count equals the real number of eligible points, with no invented end tick when maximum is off-grid.

## Draft and applied state

Default applied reading0.5 has five quarter detents. ArrowUp makes draft0.75 (applied remains0.5). Apply moves pointer to0.75. Change base to0.1: draft0.75 has native stepMismatch, nearest0.85. Use nearest updates the draft without applying. Apply updates pointer/grid and receipts. Empty required, underflow, overflow and off-grid values cannot Apply. Restore copies applied snapshot to draft; Undo restores previous applied snapshot; Reset returns to Quarter and clears history.

No external submission. FormData exists only locally and submit is prevented. CSP form-action/connect-src none, no backend or persistent storage.

## Verification

```mermaid
flowchart LR
  C[Native configuration] --> N[Native number]
  N --> V[Native validity and FormData]
  N --> M[Independent integer grid]
  M --> A[Valid local Apply]
  V --> A
  A --> S[SVG ticks and pointer]
```

- Model fixture: all 5,967 cent and 11,907 half-cent candidates over 27 configurations vs independently enumerated grid and sorted nearest-distance oracle; explicit default, offset, tie, empty and endpoint examples.
- Eight actual Chromium journeys 320/390/768/1280 widths × both motion settings. Assert genuine number attrs, valueAsNumber, required, actual FormData, checkValidity and specific flags, native keyboard step, mobile touch Apply, independent receipts, actual SVG tick data/coordinates/positive stroke length and pointer, draft/snap/restore/undo/reset and archive, changed max/step, local GET only, all artwork, no overflow/404/page errors.
- Pinned Pages after model/browser checks, independent CodeQL with full JS extraction opt-in.

## Provenance and scope

Original independently authored artwork, code and fictional text. Primary WHATWG input state conceptual reference. Public Framer OFFSET Editorial listing informs broad visual hierarchy only, no copied template design, code, assets or wording. No real physical calibration, engineering, safety, medical, pricing or financial claims. See [NOTICE](NOTICE.md), [SECURITY](SECURITY.md), [CONTRIBUTING](CONTRIBUTING.md).

## Verified deployment checkpoint — 29 December 2026

Exact repaired source [b697a02f7](https://github.com/brajesh31-dev/decimal-detent-atelier/commit/b697a02f70f8a755149c735e67fe3f14fdb10a49) passed [Pages](https://github.com/brajesh31-dev/decimal-detent-atelier/actions/runs/52614548542) with three Node suites and eight hosted Chromium journeys, including the fractional-cent regression. Both [CodeQL jobs](https://github.com/brajesh31-dev/decimal-detent-atelier/actions/runs/52614548450) passed; logs confirm four of four JavaScript files and two of two Actions workflows scanned. The vulnerability, malware, code and secret scanning lists each showed zero open alerts at the checkpoint; scanning is not a guarantee of security.

Independent checks of the published model covered 11,907 whole/half-cent values over 27 configurations with 59,724 assertions and 222 SVG position checks. The broader test found that 0.575 could previously round below the mathematical midpoint. The model was repaired before any deployment workflow was added; the original 5,967 cent cases and new 11,907 half-cent cases remain covered, with exact and adjacent midpoint regression cases.

Live browser evidence: default 0.5 at SVG x200; ArrowUp draft 0.75 kept applied 0.5/x200, then Apply moved to x290. Base 0.10 with current draft 0.75 had native stepMismatch, actual local FormData 0.75 and nearest 0.85; Apply after snap yielded ticks 10/35/60/85 and x320. Base 0.20, step 0.25, draft 0.575 showed actual native stepMismatch, FormData 0.575, nearest 0.7 and disabled Apply; Snap then Apply produced ticks 20/45/70/95 and x245. Undo returned 0.85/x320; Reset returned 0.5/x200 and disabled Undo. All numbers are fictional, not physical readings or real submissions.
