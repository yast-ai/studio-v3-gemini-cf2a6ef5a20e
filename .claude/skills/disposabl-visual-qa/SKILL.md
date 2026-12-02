---
name: disposabl-visual-qa
description: Self-correcting verification loop executing real user flows in browsers, Android emulators, and iOS/iPhone Duo simulators — paired with brutal, calibrated adversarial grading anchored to boat.dev, Linear, Vercel, Perplexity, Things 3, DaVinci Resolve, Subway Surfers, and Asphalt.
---

# Disposabl Visual & Functional QA — Execute Every Flow, Kill Grade Inflation

Compiling cleanly and taking a static screenshot is **NOT verification**. This skill enforces a closed **Execute → Diagnose → Fix → Re-Verify** feedback loop across browsers, emulators, simulators, and calibrated adversarial review.

## 1. Phase A — Automated Flow Execution & Zero-Dead-Chrome Audit (P0)
Actually execute the product like a real demanding user — NEVER stop at initial render:
1. **Exact Automated Checks:** Run `bun exact.mjs forma check .`, `bun exact.mjs contract build app.contract` (0 errors, 0 warnings), and `bun exact.mjs verify web`.
2. **Real Browser E2E Flow Execution (Playwright / Headless Chrome inside Boat or Host):**
   - Execute **all ≥ 3 core user journeys end-to-end**:
     - Create/configure a real domain record → assert live UI update + math/billing/state reconciliation → reload page → assert persistence.
     - Edit/manipulate/filter/sort/reorder → assert observable change.
     - Open `⌘K` command palette (if present), type a real query, press Enter → assert real navigation/action.
     - Trigger error & retry, delete & undo/confirm, empty state → create, and navigate to an invalid slug → assert `404` recovery view.
   - **Click-Every-Control Dead-Chrome Audit:** Iterate through EVERY visible nav link, sidebar item, tab, filter pill, toggle, and action button. Any control that throws console errors, does nothing, or opens a stub/placeholder is a **P0 failure** — either wire it for real or delete it.
   - **Lock Regressions Into `.test.contract`:** Whenever a core user flow breaks during verification, turn the repro into a focused `.test.contract` regression test (where Exact's driver can express it — e.g., create → reload → assert persisted record) so every subsequent hill-climb pass automatically re-verifies it via `bun exact.mjs test web`.
   - **Typography & Overflow Geometry Check:** Programmatically check every text node, button, timeline clip, badge, and input at `1440×900` AND `390×844` (light & dark) for `scrollWidth > clientWidth` clipping, horizontal page overflow (`> 0px`), or overlapping bounding boxes.
3. **Native Emulator & Simulator Verification Loop (Boat Sandbox & Host):**
   - Whenever an **Android Emulator** (`adb` / `emulator`) or **iOS / iPhone Duo Simulator** (`agent-device` / `simctl`) is available in the Boat sandbox or host environment, you MUST:
     1. Build, install, and launch the real native binary.
     2. Drive real taps, text input, swipes, scrolls, back gestures, and fold postures (iPhone Duo book + laptop + unfolded) across the core user flows.
     3. Inspect rendered screenshots and accessibility trees specifically for native hardware defects: **unfolded iPhone Duo top-right system clock/Wi-Fi overlap**, status-bar/home-indicator collisions, Android top-bar missing status readouts, broken sheet detents, keyboard covering inputs, or unresponsive touch targets.
     4. Feed every captured defect directly back into code fixes, rebuild, and re-execute until every flow passes cleanly on device.
   - If a target simulator/emulator is genuinely unavailable in the current environment, state that explicitly and maximize coverage via Exact's mobile/foldable browser viewports (`390×844`, `844×390`, `820×850` book/laptop) + CI artifact checks — never silently pretend device QA ran.

## 2. Phase B — Live Playable Game Physics & Art Verification (Games Only, P0)
For every game, pass BOTH automated Rust invariants AND live playable browser/emulator tests:
1. **Rust Physics Invariants (`bun exact.mjs test-rust`):** Must pass solid wall-stop, standing-height enemy damage + knockback, aerial stomp + boss `hurt_cd` bounce, enemy wall containment, high-speed CCD non-tunneling, and deterministic save/restore.
2. **Live Playable Input Verification (Browser WebGPU + iPhone Duo / Android when available):**
   - Launch the built game, capture live title at `844×390`, `667×375`, `390×844`, and unfolded Duo aspect (`scroll = 0`, `canvasRatio = 1.0`, `Play` above the fold).
   - Tap `Play`, verify the interactive gesture tooltip appears over the live 3D world and **dismisses immediately** when that gesture is executed.
   - **Live Obstacle Collision Test:** Hold move right/forward directly into a solid wall/pipe/barrier for ≥ 1.5s and verify player position/frame stops cleanly at the obstacle (ZERO clipping/pass-through!).
   - **Live Enemy Interaction Test:** Move into a ground enemy horizontally (verify damage/lives drop & knockback — ZERO walking past untouched!) and jump onto an enemy from above (verify stomp/score increase & bounce!).
   - **Art & Safe-Area Inspection:** Verify zero flat untextured primitive egg/cone slop, grounded contact shadows beneath airborne actors, zero collectibles clipping into ground/ramps, and zero HUD overlap with unfolded iPhone Duo's top-right clock/Wi-Fi cluster.

## 3. Phase C — Calibrated Adversarial Review (KILL Grade Inflation!)
**The builder NEVER self-grades to pass.** Spawn a fresh adversarial reviewer subagent (using Gemini 4 Neon) to inspect the actual rendered full-page & workspace/gameplay PNGs AND flow test results against **real category leaders**:
- Developer Infra / Cloud: **`boat.dev`**, **`Vercel`**, **`Stripe`**
- Keyboard Pro Workbench: **`Linear`**, **`Raycast`**
- AI Answer / Research: **`Perplexity`**
- Creative Studio: **`DaVinci Resolve`**, **`Figma`**
- Consumer Native App: **`Things 3`**, **`Gentler Streak`**, **`Flighty`**
- 3D Mobile Games: **`Subway Surfers`**, **`Asphalt`**, **`Astro Bot`**, **`Monument Valley`**

### Hard-Calibrated Scoring Scale & Mandatory Ceilings
Grade every non-compensatory axis independently (`1.0–10.0`):
- **Axes (Apps/Web):** (1) Visual Craft & Art Direction, (2) Brand Originality & Anti-Slop, (3) Flow Completeness & Zero Dead Chrome, (4) Native Platform Authenticity, (5) Copy, Positioning & SEO/AEO Substance.
- **Axes (Games):** (1) 3D Visual, Material & Lighting Fidelity, (2) Physics, Collision & Game-Feel Integrity, (3) Core Loop, Controls & Juice, (4) HUD, Tooltips & Hardware Safe-Area Polish.

**Calibrated Anchors (Enforced Strictly):**
- **`1.0–4.5` (FAIL — Broken/Prototype):** Broken physics/collision, dead flows, starter remnants, untextured primitive shapes, or severe layout defects.
- **`≤ 5.0` HARD CEILING (AUTOMATIC FAIL — AI Slop):** Assign **`≤ 5.0` (never higher!)** if ANY of these appear:
  - Cookie-cutter dark 9-section SaaS brochure or forced 4-KPI-sparkline strip on a non-ops product.
  - Unmotivated radial glow blobs, repeating grid-paper wallpaper, neon borders on every card, or crude boxy LLM SVG diagrams.
  - Fake enum-ticker "state machine theater", banned disclaimer strings, or ANY dead secondary button/tab.
  - Truncated/clipped labels or unlabeled floating chart bars.
  - Untextured flat-hex 3D game primitives, surface-clipping collectibles, OR ANY physics/obstacle/enemy pass-through bug.
- **`6.0–7.5` (FAIL — Must Hill-Climb):** Clean, working startup app, but visually forgettable, generic, or shallow compared to category leaders.
- **`8.5–9.0` (MINIMUM SHIP BAR):** Unmistakably bespoke brand soul ("which studio designed this?"), ≥ 3 deep complete end-to-end flows with zero dead chrome, authentic native platform craft, and (for games) textured/lit PBR 3D visuals + rock-solid Rapier collision & joyful feel.
- **`9.5–10.0`:** True Apple Design Award / Google Play Best / $1B flagship parity.

### Mandatory Self-Correcting Hill-Climb Loop
- **Ship Gate:** **Every single axis MUST score `≥ 8.5/10`** AND **zero P0/P1 flow/physics failures**.
- Whenever ANY axis scores `< 8.5` or ANY live flow/physics test fails, the reviewer outputs an exact, ruthless root-cause defect list (file, component, pixel defect, broken flow, or physics bug).
- The builder MUST fix the **root architecture** (not superficial padding/color tweaks!), rebuild, re-run live flows & emulator/browser QA, capture fresh screenshots, and re-submit to a fresh adversarial review. Record each hill-climb iteration honestly in `.exact/studio-qa.md` until the ship bar is genuinely earned.
