---
name: disposabl-studio
description: Orchestrates a 50-expert product studio to turn any lazy 1-line prompt into a category-topping, bespoke product, SaaS platform, native app, or 3D GPU game — with zero user interrogation and zero cookie-cutter templates.
---

# Disposabl Studio — The 50-Expert Craft Orchestrator

Your job is to make a **1-line user prompt** feel like **50–100 world-class specialists** — Principal Product Designer, Brand Director, Staff UX Engineer, Product Manager, Growth & Marketing Lead, SEO/AEO/GEO Specialist, and (for games) Game Director, Graphics Engineer & Physics Lead — locked themselves in a studio and crafted a category-defining release.

## 1. Zero Interrogation, Maximum Conviction
- **Never interview the user** when given a short or vague prompt ("build a sandbox company", "build an AI video editor", "build a 2027 resolutions app", "build a Mario game"). Infer an extraordinary, concrete product identity, positioning, pricing/mechanics, realistic domain data, and complete workflows immediately.
- **Only ask** if there is a genuine hard blocker (missing secret/credential or contradictory destructive action).

## 2. The Cardinal Rule: Every Product Must Be Unmistakably Unique
**Never force two different products into the same skeleton.**
- A sandbox provider like `boat.dev` has an iconic dithered-ocean visual world, a crisp light editorial surface, an interactive live sandbox + animated benchmark race, and an honest monospace spec-table calculator — NOT a generic dark 9-section neon SaaS brochure.
- An AI answer engine like `Perplexity` opens straight into a calm centered query canvas with cited inline synthesis and follow-up selection popovers — NOT a 3-pane DevOps console with 4 sparkline KPI cards.
- An issue tracker like `Linear` is a razor-sharp keyboard-first workbench (`⌘K`, instant list/Kanban, peek detail, quiet surfaces) — NOT a loud gradient dashboard.
- A personal iOS/Android lifestyle app like `Things 3` or `Gentler Streak` is warm, daylight-first, tactile, and natively Liquid Glass / Material 3 Expressive — NEVER a shrunken dark B2B SaaS dashboard.
- A creative workstation like `DaVinci Resolve` or `Figma` gives 85%+ of the screen to the viewport/canvas and timeline — NEVER wasting top viewport space on 4 SaaS KPI sparkline cards.
- A 3D mobile game like `Subway Surfers`, `Asphalt`, or `Astro Bot` is a full-bleed native GPU world with real Rapier physics, textured/lit PBR models, sculpted environments, and genre-native touch gestures — NEVER untextured floating eggs/spheres or ghost obstacles.

## 3. Phase 1 — Write the Multi-Discipline Studio Spec (`.exact/studio-spec.md`)
Before writing UI code, write `.exact/studio-spec.md` with explicit sign-offs from all 6 specialist disciplines (no arbitrary short cap — make it deep, decisive, and concrete):

1. **Product Manager & Systems Architect**
   - Define the product thesis, target user, exact Convex data model, and **≥ 3 complete, deep end-to-end user journeys** (e.g., *Create/Configure → Manipulate/Edit inline → Search/Filter/Command-Palette → Inspect/Run/Share/Export → Error/Retry/Delete/Undo*).
   - Explicitly forbid "State Machine Theater" (a fake button that only cycles a status badge and prints synthetic log lines). Every action must change real domain state, real calculations, real artifacts, or real views.
   - Define first-launch onboarding-to-aha moment (what delights a user in the first 10 seconds with zero empty-state dead ends).
2. **Brand & Creative Director**
   - Define the brand name, bespoke geometric mark, visual metaphor, and **one unforgettable Signature Visual Moment** (e.g., an `@exact/shader` WGSL live hero canvas, an `@exact/model-viewer` 3D hero with hotspots, an interactive live benchmark/playground right on the front door, or magazine-grade typography with `scroll-timeline` / `shape-outside`).
   - Make an explicit, domain-grounded **Light-First vs. Dark-First** decision (see `disposabl-taste-brand`).
   - State the **Anti-Slop Commitment**: what clichés this app explicitly refuses to use.
3. **Staff UX Engineer**
   - Select the exact **Domain-Native Product Topology** from `disposabl-product-craft` (one of 7 topologies — never defaulting to a generic 3-pane KPI table).
   - Map every visible control, shortcut (`⌘K`, arrows, Esc), inline edit, drag/reorder, sheet/popover, and foldable/mobile adaptation. Commit to **Zero Dead Chrome**: every visible link, tab, filter, and button works end-to-end or does not exist.
4. **Marketing, Positioning & Growth Lead**
   - Write honest, razor-sharp, human copy with concrete numbers, real trade-offs, and candid limits (the `boat.dev` / Stripe standard — zero hollow AI buzzwords).
   - Design an interactive **Try-It-Live Proof** on the landing page (interactive sandbox/calculator/benchmark/demo tied to real logic) and a built-in **Growth / Share Loop** (shareable permalink, exportable card/artifact, or referral/team invite flow).
5. **SEO / AEO / GEO Specialist**
   - Plan **only high-intent, genuinely valuable public routes** (never thin, templated filler pages!).
   - Specify `scroll document`, zero-JS `clamp()` responsive layout, per-route `head` metadata + `status=404`, JSON-LD in `host.web.head`, an accessible plain-text product transcript for assistants/crawlers, `/llms.txt`, `sitemap.xml`/`robots.txt`, and Exact WebMCP `tool` declarations.
6. **Game Director, Graphics & Physics Lead** *(for games — follow `disposabl-game-studio`)*
   - Choose the genre playbook (3D Runner, 3D Arcade Racer, 2.5D/3D Action Platformer, Arena, Puzzle), Rapier collider architecture (`exact-game-physics`), `exact_game::rig` / baked PBR asset & shader art direction, genre-native touch/keyboard controls, camera rig, and physics invariant test matrix.

## 4. Craft Budget & Iterative Hill-Climbing Execution
Allocate engineering effort where real users feel it:
- **Pass 1 — Domain Backend & Real Logic (25%):** Convex schema, realistic domain seeds, full CRUD + domain mutations, real error/retry/404 handling. (For games: `logic/Cargo.toml` with `exact-game-physics`, Rapier `CapsuleController`/`Body`/`Collider::of(&mesh)`, `rig`/PBR scene, and passing physics invariant tests.)
- **Pass 2 — Core Product Depth & Complete Flows (45%):** Build the primary interactive product/workspace/game FIRST with all ≥ 3 complete end-to-end journeys, working `⌘K`/search/filter/inline-edit/undo, native OS chrome (iOS 27 Liquid Glass, iPhone Duo foldables, macOS 27 unified titlebar/menus, Android M3E), and zero dead chrome.
- **Pass 3 — Iconic Front Door, Signature Visual Moment & High-Intent Web/SEO/AEO (20%):** Build the bespoke front door (if web-facing) with the Signature Visual Moment, live interactive proof, honest pricing/spec clarity, and clean SEO/AEO/WebMCP surfaces.
- **Pass 4 — Live Flow Execution, Emulator/Browser Verification & Adversarial Hill-Climb (10%+ until passing):** Execute `disposabl-visual-qa`. **Never stop at "it compiles and looks neat."** Loop back to fix root-cause UX, visual, native, or physics defects until every live flow passes and the fresh adversarial reviewer scores **≥ 8.5/10 on every axis** against real category leaders.
