---
name: disposabl-build-app
description: End-to-end engineering spine for building, verifying, and shipping Disposabl apps and Native GPU games on Exact + Convex across web, iOS 27, iPhone Duo, Android Material 3 Expressive, macOS 27, Windows, Linux, REST, CLI, SDK, MCP, and agent plugins.
---

# Disposabl Build App — Engineering & Delivery Spine

Use this skill for every Disposabl project. It owns scaffolding, platform flags, R0 teardown, Convex wiring, build/CI delivery, and routing into the 50-Expert Studio workflow.

## 1. The 50-Expert Studio Suite (Read Every Relevant Skill First)
Never improvise from starter defaults. Load and execute the suite in order:
1. **`disposabl-studio`** — 50-Expert Studio orchestration: infer an ambitious Multi-Discipline Studio Spec (PM, Brand Director, UX Engineer, Marketing/Growth, SEO/AEO/GEO, Game Director) with zero user interrogation.
2. **`disposabl-product-craft`** — Domain-native product topology (never a cookie-cutter dashboard!), ≥ 3 complete end-to-end user journeys, zero dead chrome, native iOS 27 / iPhone Duo / macOS 27 / Android M3E idioms, and high-value SEO/AEO/GEO + WebMCP.
3. **`disposabl-taste-brand`** — Concept-driven art direction, light/dark ergonomic polarity, visual restraint, anti-slop banlist, `app.forma` full token system, `@exact/shader` / `@exact/model-viewer` / Liquid Glass / motion craft.
4. **`disposabl-game-studio`** — **Mandatory for every game.** Native Exact GPU (`"game"` in `app.json` + `exact-game` + `exact-game-physics` Rapier 3D + `exact_game::rig` + PBR materials/textures/shaders). Normal app-mode SVG/Canvas2D games are forbidden.
5. **`disposabl-visual-qa`** — Live browser + emulator/simulator user-flow execution, physics/collision verification, click-every-control dead-chrome audit, and calibrated adversarial review (AI slop capped `≤ 5/10`; ship bar `≥ 8.5/10` on every axis) with a mandatory self-correcting fix loop.

## 2. Platforms, `disposabl.json`, & `app.json`
- Enable ONLY the platforms the user requested (plus `web`, which is always included). If the user does not specify platforms for an app or game, default to `android,ios` (+ `web`). If they ask for "all platforms" or an all-surface studio, enable all 12 (`web`, `ios`, `android`, `macos`, `linux`, `windows`, `api`, `cli`, `sdk`, `mcp`, `claude`, `codex`).
- Keep `app.json` (`name`, `short_name`, `app.name`, `icons`) and `disposabl.json` synchronized with the brand name and requested platform set.
- **Opaque App Icon Rule (P0 — iOS App Store rejects alpha):**
  - Generate `apps/apps/assets/icon.png` as a **1024×1024 opaque RGB PNG** (`colorType = 2`, no `tRNS` chunk, no alpha channel) with an iconic, bespoke mark — never the starter placeholder.
  - Verify before push:
    ```sh
    bun -e 'const b=await Bun.file("apps/apps/assets/icon.png").bytes(); const w=new DataView(b.buffer).getUint32(16), h=new DataView(b.buffer).getUint32(20), ct=b[25]; if(w!==1024||h!==1024||ct!==2) throw new Error(`Bad icon: ${w}x${h} colorType=${ct}`); console.log("OK 1024x1024 RGB");'
    ```
    On macOS also check `sips -g hasAlpha apps/apps/assets/icon.png` (`hasAlpha: no`).

## 3. R0 — Destroy Starter Plumbing Completely (P0)
Before building your product, delete every trace of the starter app (`Starter`, `Items`, `Hello Disposabl`, `notes`, `disposabl-starter`, starter hero/sample rows, starter strings, starter Convex tables):
- Replace `packages/backend/convex/schema.ts` and functions with domain-native tables and real CRUD/domain mutations (with lightweight `setTimeout` / timed async realism where helpful so loading, saving, error, retry, empty, and 404 states are genuinely exercised).
- Replace `apps/apps/app.contract`, `apps/apps/app.forma`, `apps/apps/app.ts`, and `apps/apps/strings/en.json` completely.
- Every shipped app must pass:
  ```sh
  grep -rnE "Starter|Hello Disposabl|disposabl-starter|Sample item" apps/apps/ packages/backend/convex/ || echo "CLEAN"
  ```

## 4. Native GPU Game Wiring (Mandatory for All Games)
For every game (2D, 2.5D, or 3D), wire Exact's native GPU + Rapier physics engine from minute one:
- In `apps/apps/app.json`, declare `"game": { "assets": true, "audio": true }` (plus `"render"` if adding custom WGSL post-FX/surface hooks).
- Create `apps/apps/logic/Cargo.toml` linking `exact-game` and `exact-game-physics` against `workspace = "../.shells"` (see `disposabl-game-studio` for the exact verified manifest).
- Keep Convex leaderboard/progression/save mutations in `packages/backend/convex/` and wire them cleanly alongside the Rust world (`app.ts` + Rust data bridge).
- Never render a game in normal app mode with DOM/SVG/Canvas2D sprites or on-screen D-pad/button trays.

## 5. Self-Correcting Build, Verification & Delivery Loop
Never push code on first compile. Run this loop until every check is green:
1. **Typecheck & compile:**
   - Backend: `bunx tsc --noEmit` in `packages/backend` (and Convex deploy/typegen if configured).
   - App: `bun exact.mjs forma check .`, `bun exact.mjs contract build app.contract` (0 errors, 0 warnings), `bun exact.mjs web-build`.
   - Games: `bun exact.mjs check`, `bun exact.mjs test-rust` (including mandatory physics/collision invariant tests), and `bun exact.mjs web-build` (verify both app and GPU Wasm outputs).
2. **Execute live user flows & hardware/emulator QA (`disposabl-visual-qa`):**
   - Run `bun exact.mjs verify web` and automated Playwright flow scripts executing **every core user journey** and clicking **every visible control** (zero dead chrome, zero broken flows).
   - For games, execute live browser/emulator collision & gameplay verification (walking into solid walls stops `x`; touching enemies deals damage/knockback; stomping from above bounces; zero pass-through).
   - Whenever an Android Emulator or iOS / iPhone Duo Simulator is available in the Boat sandbox or host, build, install, launch, drive real taps/swipes/postures through the core flows, and inspect live screenshots.
3. **Adversarial Review & Hill-Climb:**
   - Run a fresh adversarial visual + UX + copy + physics critique against real category leaders (`boat.dev`, `Linear`, `Vercel`, `Perplexity`, `Things 3`, `DaVinci Resolve`, `Subway Surfers`, `Asphalt`).
   - Feed every defect back into root-cause fixes and re-verify until every axis clears `≥ 8.5/10` with zero P0/P1 failures.
4. **Ship cleanly:** Commit with clear history, push to `main`, verify GitHub Actions deployment passes, and confirm live HTTP 200 on the deployed routes.
