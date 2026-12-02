---
name: disposabl-taste-brand
description: Concept-driven art direction, visual restraint, anti-slop banlist, full app.forma token & multi-axis theming, WGSL GPU shaders, interactive 3D model viewers, scroll/drag motion, and bespoke typography.
---

# Disposabl Taste & Brand — Art Direction, Restraint & Signature Craft

World-class products (*boat.dev*, *Linear*, *Vercel*, *Stripe*, *Perplexity*, *Things 3*, *DaVinci Resolve*) feel unforgettable because of **conviction, restraint, optical precision, and one iconic visual idea** — NEVER because they checked off 6 gradients, 6 boxy SVGs, and a dark grid-paper background.

## 1. Concept-Driven Art Direction (Kill Slug-Hashing & Dark-Mode Monoculture)
Derive every visual choice from the product's soul, emotional tension, and real-world ergonomic context:
- **Choose Polarity Deliberately (NOT dark-by-default!):**
  - **Daylight / Editorial Light-First:** Ideal for consumer lifestyle, personal finance, wellness/habits, writing, commerce, and high-conviction developer marketing front doors (*boat.dev*, *Stripe*, *Vercel*, *Things 3*, *Notion*). Warm paper, cool alabaster, crisp architectural white, or bold editorial color blocks feel fresh, human, and confident.
  - **Restrained Obsidian / Graphite Dark-First:** Ideal for pro video/audio/color grading (*DaVinci Resolve*), night-ops consoles, keyboard-first dark workbenches (*Linear*), or neon arcade worlds. Use ultra-subtle tonal layering (3–4% luminance steps) and hairline dividers — NEVER neon borders.
  - **Always support full `light-dark(...)` and multi-axis theming** in `app.forma` so users can switch cleanly via `setScheme("light" | "dark" | "system")` or `setMode(...)`.
- **Invent ONE Unforgettable Signature Visual Moment:**
  Every app must have a centerpiece that makes a stranger stop scrolling and ask *"which studio designed this?"* — for example:
  - A **custom WGSL GPU fragment shader** (`bun exact.mjs add @exact/shader`, `canvas surface=shader(src="assets/hero.wgsl", maxFps=30, alphaMode="premultiplied")`) painting a living dithered ocean sunrise, optical light refraction, or atmospheric aurora mesh on WebGPU/Metal/Vulkan.
  - An **interactive 3D GLB product/hardware showcase** (`@exact/model-viewer` with `cameraControls=true` and 3D-projected `ModelHotspot` callouts).
  - A **live interactive domain visualizer or animated race/benchmark** tied to real user controls (like `boat.dev`'s interactive sandbox + sailboat CPU race).
  - **Museum-grade editorial typography & composition** using `color(display-p3 ...)`, variable font animation, `shape-outside` / `wrap-flow`, and zero-JS `scroll-timeline` / `view-timeline` reveals.
- **Bespoke Brand Identity:**
  - Design an original, geometric brand mark (clean SVG + `icons` token in `app.forma` + matching 1024×1024 opaque RGB `assets/icon.png`).
  - Bundle real open-source display + body + mono font files locally in `apps/apps/assets/fonts/` (declared via `font "..."` in `app.contract`) with optical tracking (`-0.025em` to `-0.04em` on large display — never crushing letters together!), clear size jumps (`3.5x–4.5x` hero-to-body ratio), and `tabular-nums` on all numeric columns/timers/prices.

## 2. The Anti-Slop Banlist (Hard P0/P1 Violations)
If ANY of these appear, the design fails review immediately (`≤ 5/10` hard ceiling):
1. **No AI-slop wallpaper:** Zero unmotivated floating radial glow blobs and zero repeating 48px masked grid-paper backgrounds slapped behind generic dark sections.
2. **No neon-bordered card soup:** Never wrap every list row, stat card, or tile in bright colored borders (coral/red/green/cyan outlines). Use tonal surface elevation, 1px subtle hairlines, generous whitespace, and Liquid Glass translucency; reserve saturated accent color strictly for the primary action and true semantic status.
3. **No boxy LLM-drawn SVG flowchart slop:** Do not draw crude rectangles-and-arrows SVG diagrams just to hit an SVG count. Use real interactive UI specimens, custom WGSL shaders, clean calibrated data visualizations with axes/labels, or crisp minimalist geometric illustrations.
4. **No unrequested 4-KPI sparkline strips:** Never paste 4 tiny boxes with squiggly synthetic sparklines across the top of a creative app, AI canvas, consumer app, or keyboard workbench.
5. **No clipped, truncated, or cramped typography:** Every label, badge, placeholder, timeline clip, KPI subtitle, and button must breathe cleanly with zero mid-word cutoffs or awkward 2-line badge collisions. Use `-exact-fit="shrink" white-space="nowrap"` on large numeric readouts where appropriate.
6. **No generic AI buzzword copy:** Ban `"Supercharge"`, `"Revolutionize"`, `"Seamless"`, `"Unleash"`, `"Next-gen"`, `"AI-powered platform"`, `"Elevate your workflow"`. Write like a world-class founder & staff engineer: crisp, concrete, honest, memorable.

## 3. Full-Spectrum `app.forma` Craft (Exact Native Syntax)
Use `app.forma` as a complete design system — not just a flat list of colors:
- Declare canonical **`AccentColor`** and **`AccentColorText`** so native iOS/macOS/Android buttons, focus rings, switches, sliders, and selection highlights automatically adopt your brand identity.
- Store **spacing**, **radii**, **font families**, **type scale**, **semantic surface/ink/border colors** (`light-dark(...)`, `color(display-p3 ...)`), **multi-axis modes** (`axes` — e.g. `dark-style = dim | black under scheme=dark`), and **hybrid brand icons** (`icons` mapping `icon.play = icon(sf "play.fill", svg "icons/play.svg")`).
- Validate every build with `bun exact.mjs forma check .`.

## 4. Exact Motion, Tactility & Surface Physics
Make every interaction feel physically alive without JS jank:
- **Zero-JS Scroll & Drag Timelines:** Use `scroll-timeline`, `view-timeline`, `animation-timeline="view()"`, and `-exact-drag-timeline="--swipe x"` so reveals, parallax, and swipe cards track fingers and scroll wheels at native 120Hz.
- **Velocity-Preserving Springs & Shared Elements:** Use `-exact-spring(300, 30, 1)`, `-exact-translate-velocity`, `sharedElement="…"`, `navigationSource="card-id"`, and `::view-transition-new` / `::view-transition-old`.
- **Instant Tactile Feedback:** Style `:hover`, `:focus-visible`, and zero-round-trip `:active` (`-exact-press-scale=0.97`, `-exact-hit-slop="12px"`, `-exact-press-haptic="selection" | "impact-light"`), and fire `haptic("success" | "warning" | "error")` on meaningful outcomes.
- **True Glass & Vibrancy:** On iOS 27 / macOS 27, use `backgroundMaterial="glass" | "thin" | "sidebar" | "hud-window"` with `-exact-glass-tint="rgba(…)"` and `glassGroup=<points>` — never stacking `background-color` directly onto a `backgroundMaterial` node.
- **Respect Reduce Motion & Accessibility:** Shaders (`@exact/shader`) and transitions respect Reduce Motion automatically; keep WCAG AA/AAA contrast (`≥ 4.5:1` body, `≥ 3:1` large/UI) in BOTH light and dark modes, and size text in `rem` so Dynamic Type / `setRootFontSize` scales cleanly.
