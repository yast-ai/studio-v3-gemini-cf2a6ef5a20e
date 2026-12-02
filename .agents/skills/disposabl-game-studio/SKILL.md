---
name: disposabl-game-studio
description: Native GPU Game Studio v5 — builds Subway Surfers, Asphalt, and Astro Bot caliber 3D/2.5D/2D games on Exact's native GPU engine (Metal/Vulkan/WebGPU) with mandatory Rapier 3D physics (exact-game-physics), procedural/baked skinned rigs & PBR materials, custom WGSL render hooks, genre-native controls, and automated physics invariant verification.
---

# Disposabl Game Studio v5 — Native GPU, Rapier 3D Physics & AAA Art Direction

Every game built on Disposabl MUST run on **Exact's native GPU engine** (`"game"` in `app.json` + Rust `exact-game` + **`exact-game-physics` Rapier 0.35.3**). Normal app-mode DOM/SVG/Canvas2D games, untextured primitive egg/cube worlds, hand-rolled ghost collision, and on-screen D-pad trays are **strictly forbidden**.

## 1. Mandatory Project Architecture (`app.json` + `logic/Cargo.toml`)
Without `logic/Cargo.toml`, Exact only links `exact-game` (NO Rapier physics!). Every game MUST create `apps/apps/logic/Cargo.toml`:
```toml
[package]
name = "my-game-logic"
version = "0.1.0"
edition = "2021"
workspace = "../.shells"

[dependencies]
exact-game.workspace = true
exact-game-physics.workspace = true

[dev-dependencies]
exact-game-bake.workspace = true
```
In `apps/apps/app.json`, enable native GPU, assets, and audio (plus optional custom WGSL render hooks crate):
```json
{
  "game": {
    "assets": true,
    "audio": true
  }
}
```
Full-bleed canvas in `apps/apps/app.contract`: render `<canvas surface=game(...)>` at `inset=0` (`width=100% height=100%`, `100%` of viewport, zero scrollbars, zero permanent control trays). Overlay ONLY safe-area translucent corner HUD pills and self-dismissing live interactive gameplay tooltips.

## 2. Mandatory Real Physics & Collision (`exact-game-physics` — Rapier 0.35.3)
**NEVER hand-roll `position.x += input * 0.03` or ad-hoc 1-way floor checks.** That causes players to clip through walls, pipes, and enemies.

### Verified Rapier Setup Pattern
```rust
use exact_game::{
    motion::{Gravity, Jump, Move},
    rig::{self, Gait, Rig},
    *,
};
use exact_game_physics::{self as physics, Body, BodyKind, CapsuleController, Collider, Shape};

// In Game::setup AND Game::register:
physics::register(w);
```
- **Every Solid Obstacle MUST Have a Matched Collider:**
  - Terrain/hills/ramps: `let (mesh_data, shape) = Shape::heightfield(rows, cols, heights, scale)?;` — visual mesh and collision terrain are guaranteed identical!
  - Cliffs, steps, walls, pipes, trains, guardrails, blocks, `?` caches (spent AND unspent!), pillars: attach `Collider::of(&mesh)` (or explicit `Shape::Box` / `Shape::Cylinder` / `Shape::ConvexHull` / `Shape::Mesh` + `Collider::extra` for compound shapes). **Static obstacles need no `Body`; moving platforms/trains get `Body { kind: BodyKind::Kinematic, ..Default::default() }`.**
  - Fast dynamic bodies (vehicles, projectiles, falling crates): set `Body { ccd: true, .. }` (continuous collision detection — zero tunneling at high speed!).
- **Player Controller (`CapsuleController`):**
  - Spawn the player root upright at unit scale with `CapsuleController { radius, height, step, slope_degrees, ..Default::default() }`, and attach the visual animated character as a `Parent(player)` child so visual squash/lean never corrupts collider alignment!
  - Match the visual character's height/head/hat EXACTLY to the collider height (zero head-clipping into ceilings!).
  - Each fixed tick: compute velocity via `Move` / `Jump` / `Gravity`, call `physics::capsule(w, "player").step(velocity)` (auto-handles walls, slopes, step-up, ground snap, moving-platform carry, and crate pushing!), then `physics::step(w)`. For 2.5D side-scrollers, lock `position.z = 0.0` after the step.
  - Use `physics::queries(w)` (`raycast`, `sweep`, `overlap`) for upward block-bonk detection, ground clearance, and safe corner nudging (NEVER nudge sideways without sweeping first to prove the destination is clear!).
- **Enemy Collision, Stomp & Hurtbox Invariants (ZERO Pass-Through!):**
  - Give grounded enemies their own `CapsuleController` or `physics::sweep` against static solids so walkers and sliding shells **stop/bounce off pipes, steps, and walls** — never walking through geometry!
  - **Full Interval Overlap:** Test `player_bottom < enemy_top && player_top > enemy_bottom` (NEVER a single foot point offset!).
  - **Strict Stomp vs. Side Contact:** Stomp fires ONLY when `prev_player_bottom >= enemy_mid_y && player_vy <= 0.0 && !grounded` (never from an upward dash or standing side collision!).
  - **No Invuln/Cooldown Phase-Through:** If `stomp_ok` triggers while a boss/enemy has `hurt_cd > 0.0`, STILL apply upward bounce velocity (`vy = STOMP_BOUNCE`) so the player bounces cleanly off the boss instead of falling straight through it. On side contact, deal damage and apply clear horizontal knockback separation away from `enemy.x`.

## 3. AAA 3D Visuals, Skinned Rigs, PBR Materials & Post-FX (Ban Flat Primitive Slop!)
A game made of untextured flat-hex spheres, cones, and egg-hills **fails QA automatically (`≤ 5/10`)**. Use Exact's full GPU stack:
- **Skinned Animated Characters (`exact_game::rig`) or Baked `art/*.glb`:**
  - Build smooth-weighted articulated heroes & enemies with `Rig::humanoid(h)` / `Rig::quadruped(l)` / custom `Rig::new().bone(...).limb(...).spine(...)`, procedural clips (`idle`, `walk`, `run`, `flinch`), `Animator::new([rig::locomotion(...)])`, `rig::drive(w, "hero", "move", speed)`, `animation::step(w)`, `animation::Layers` (upper-body attack/flinch), and `SocketFollow` (capes, backpacks, weapons, headlights).
  - Sync footstep audio directly to the rig's `"step"` markers!
- **Real PBR Textures, Custom Meshes & Material Craft:**
  - Generate or ship crisp PBR textures under `art/textures/*.png` (sRGB albedo/emissive) and `art/data/*.png` (normal, metallic-roughness, AO) — Exact auto-bakes them to BC7/ASTC 4x4.
  - Build architectural custom meshes via `MeshData` (`w.generated` / `w.generated_model` — beveled bricks, sculpted `?` blocks, tiered temples, steel viaducts, subway cars, sculpted sports cars with wheel wells & spoilers, layered mountain ridges) instead of raw cones/ellipsoids.
  - Use **`MaterialData.clearcoat` & `clearcoat_roughness`** (glossy car paint for Asphalt-grade racers), **`MaterialData.rim`** (crisp Fresnel rim lighting on heroes/collectibles), **`MeshData.outline`** (stylized inverted-hull outlines for cartoon/Mario worlds), and **`MaterialOverrides` with live interpolated `uv_offset` / `uv_offset_previous`** (scrolling asphalt roads, glowing boost pads, rushing waterfalls, conveyor belts!).
- **Atmosphere, Lighting, Water & VFX:**
  - Enable 3-cascade directional sun **`Shadows`** (`ReceiverPlane` / `PcfSoft`), **`EnvironmentMap`** or procedural sky IBL, height **`Fog`**, **`Bloom`**, **`AmbientOcclusion`** (SSAO), and clustered **`PointLight` / `SpotLight`** (headlights, lava glow, neon tunnels, streetlights).
  - Use **`Water::at(height)`** with dual animated `Waves`, `Caustics`, and volumetric `Shafts` for coastal/island/canal stages.
  - **Mandatory Grounded Contact/Blob Shadow** directly beneath every airborne player, enemy, or vehicle so 3D depth is readable at a glance.
  - Use **`ParticleLook`** (`Emitter` + `WorldSpace` + soft velocity-stretched flipbook textures) for drift sparks, nitro flames, jump dust, coin bursts, and impact hit-sparks.
  - For flagship runners/racers, add a lightweight `<name>-render` WGSL **`Hooks`** crate (`post` stage for radial speed lines, boost chromatic aberration, vignette; `CustomMaterial` for track curvature or wind-sway foliage).
- **Audio & Juice:**
  - Pair `Synth` / sampled `.wav` (`art/*.wav` -> `Sample::new(...)`) with `audio::Spatial` and live **`audio::pitch(w, id, rate)`** (revving engines, escalating combo chimes), plus 35–50 ms hit-stop, subtle camera anticipation/banking/shake, and FOV speed curves.

## 4. Genre-Native Controls, Live Tooltips & iPhone Duo Safety
**Stop forcing left-thumb stick on every genre!** Pick the control contract native to the genre, with **zero permanent button trays** (keep an optional *Visible Controls* toggle inside Pause, off by default):
- **3D Endless Runner (*Subway Surfers*):** 4-way swipe anywhere on screen (left/right lane switch, up jump, down fast-fall roll) + keyboard Arrows/WASD. Guaranteed-solvable procedural lane chunks + stumble-vs-crash forgiveness + seamless attract-to-play camera swoop.
- **3D Arcade Racer (*Asphalt*):** Split-screen invisible left/right steer (or `Stick::or_tilt(Tilt)` tilt toggle) + tap/hold drift + swipe-up nitro boost + keyboard Arrows/WASD/Space/Shift.
- **2.5D/3D Action Platformer (*Mario 3D World* / *Astro Bot*):** Dynamic floating left-thumb stick ring (invisible until touched, vanishes on lift) + right-half tap/hold variable jump + swipe dash + full keyboard Arrows/WASD/Space/Shift (**NEVER let desktop mouse clicks zero keyboard movement!**).
- **Interactive Self-Dismissing Onboarding:** Start directly in the live animated 3D world (title floats cleanly in open sky — never trapped inside a dark web card). On `Play`, show 1 concise floating gesture tooltip at a time (`Drag left to run` / `Swipe to switch lanes` / `Tap right to jump`) that **immediately dismisses the moment the player performs that gesture**.
- **Unfolded iPhone Duo Hardware Safety (Mandatory):**
  - Adapt cleanly to book-fold (hinge-clear HUD) and laptop-fold (top GPU viewport `0 0`, bottom translucent tactical deck `0 1`).
  - **Top-Right Status Clearance:** On unfolded iPhone Duo (`2853×2007` landscape), the iOS system clock + Wi-Fi indicator occupies the top-right corner. Inset top-right floating pills (`Pause`, `Account`, `Leaderboard`) with extra trailing clearance on wide unfolded viewports so zero HUD buttons ever collide with the system status cluster.

## 5. Mandatory Automated Physics & Playable Verification (Rust + Live Browser/Emulator)
Every game MUST ship `logic/tests/physics_invariants.rs` passing `bun exact.mjs test-rust` AND live browser/emulator input verification proving:
1. **Solid Wall Stop:** Driving continuously into a solid wall/pipe/barrier/cliff stops forward position dead (`x` cannot pass the obstacle face).
2. **Grounded Enemy Contact:** Walking directly into a grounded enemy at standing height (NOT synthetic offset!) triggers damage + knockback separation — zero pass-through.
3. **Aerial Stomp & Boss `hurt_cd` Bounce:** Jumping onto an enemy from above stomps & bounces; stomping a boss during `hurt_cd` STILL bounces upward cleanly (zero fall-through).
4. **Enemy Solid Containment:** Walkers and kicked shells reverse/bounce off walls and pipes instead of passing through them.
5. **High-Speed CCD & Determinism:** Max-speed dash/boost never tunnels thin walls; save/restore produces identical state; zero `NaN` transforms.
6. **Live Browser / Emulator Playtest:** Drive real keyboard/touch inputs in the live WebGPU build (and iPhone Duo / Android emulator when available) into an obstacle and an enemy, verifying solid stop, damage, stomp, HUD update, and clean visual pixels!
