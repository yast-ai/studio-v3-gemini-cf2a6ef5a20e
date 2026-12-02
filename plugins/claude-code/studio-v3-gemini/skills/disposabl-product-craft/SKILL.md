---
name: disposabl-product-craft
description: Domain-native product topologies, complete end-to-end user flows, zero-dead-chrome UX engineering, authentic iOS 27 / iPhone Duo / macOS 27 / Android Material 3 Expressive craft, and high-value SEO / AEO / GEO + WebMCP architecture.
---

# Disposabl Product Craft — Topologies, Complete Flows & Native Mastery

This skill kills the two biggest sources of "AI slop": (1) forcing every product into the same 9-section dark landing page and 4-KPI-sparkline 3-pane SaaS table, and (2) shipping hollow status-cycling facades instead of complete user flows.

## 1. Choose a Domain-Native Product Topology (Never Cross-Pollute!)
Pick the topology that belongs to the product's actual job. **Do NOT paste KPI sparkline strips, sidebars, or 9-section brochures where they do not belong.**

### Topology A — Interactive Editorial & Live-Proof Web *(boat.dev, Stripe, Vercel)*
- **Best for:** Developer tools, cloud infra, APIs, flagship product marketing front doors.
- **Structure:** Tailor section count to the story (**4–6 unforgettable, high-conviction sections beat 9 padded blocks**).
  1. **Signature Hero:** Bold visual world (`@exact/shader` WGSL canvas, `@exact/model-viewer` 3D hero, or razor-sharp editorial typography) + ultra-clean minimal nav (2–4 links) + 1 sharp headline + immediate copyable CLI/install or primary action.
  2. **Live Interactive Proof:** Let the visitor *actually use* the product right in the page — a live runnable sandbox/command playground, an animated honest benchmark comparison with Replay, or a real live pricing/spec calculator.
  3. **Honest Technical Clarity:** Real spec tables, real code/CLI/SDK/MCP tabs with copy & runnable sample output, transparent pricing & candid limits (state what it does NOT do — honesty converts better than hype).
  4. **Credible Proof & Clean Exit:** Real-sounding customer quotes or engineering case notes + crisp CTA + lean footer.
- **Exact Web Ergonomics:**
  - Use `scroll document id="page"` for native browser scroll, mobile address-bar collapse, `#anchor` links, and printing.
  - Use zero-JS responsive `clamp()` layout expressions with `-exact-layout-transition` so `render=build` pages render identically before hydration with zero layout shift; pair with `activate=idle` or `activate=interaction` on marketing/docs routes.

### Topology B — AI Answer & Synthesis Canvas *(Perplexity, Claude)*
- **Best for:** AI search, research assistants, copilot/agent workspaces.
- **Structure:** Calm centered query canvas on entry → streaming/structured cited synthesis with inline interactive source chips (`textarea markup="markdown" atoms="citation mention"` + `atom citation prefix="["`) → highlight-to-ask `selectionchange` popovers → collapsible source/thread drawer → real follow-up thread persistence. Zero KPI card clutter.

### Topology C — Keyboard-First Pro Workbench *(Linear, Raycast, Superhuman)*
- **Best for:** Issue trackers, CRM, project/team workspaces, productivity tools.
- **Structure:** Quiet, ultra-fast primary collection (dense keyboard-navigable list OR multi-column Kanban via `list virtualized=true reorderGroup="board" reorderdrop=moved`) + real working `⌘K` command palette (`aria-keyshortcuts="Meta+K Control+K"` + `dialog closedby="any"` + `input role="combobox" aria-expanded aria-controls aria-activedescendant`) + instant inline editing (`editable-rows`) + right peek detail drawer + filter/view switcher + undo toast. **Zero decorative KPI sparklines on top.**

### Topology D — Viewport-First Creative Studio *(DaVinci Resolve, Premiere Pro, Figma)*
- **Best for:** Video/audio/photo editors, design tools, CAD, music/sequencers.
- **Structure:** **≥ 85% of viewport** belongs to the live monitor/canvas (`canvas surface=...`, `scroll -exact-max-zoom=4 -exact-min-zoom=0.5`, `pan=`) and multi-track timeline / layers. Dock compact tools, media bin, and precision inspector / AI co-pilot cleanly at the edges. **NEVER place 4 SaaS KPI sparkline cards above the viewport.** Ensure every timeline clip label fits cleanly with ellipsis or adaptive zoom — zero text overflow.

### Topology E — Operational Infrastructure Console *(Cloud VMs, Deployments, Telemetry)*
- **Best for:** ONLY genuine cloud, sandbox, fleet, or observability dashboards.
- **Structure:** Real filterable/sortable fleet table or split view + working creation/fork/configure flow (choose size/region/image/env!) + real detail inspector with live streaming log tail (`list virtualized=true scroll-start="end" scrollFollowEnd=true`) + **labeled, axis-calibrated charts** (X-axis labels, Y-axis scale, hover/selected values — never unlabeled floating bars) + working search/`⌘K` + confirmed destructive actions + real billing/quota math that updates dynamically.

### Topology F — Consumer Native Editorial & Lifestyle App *(Things 3, Gentler Streak, Flighty, Day One)*
- **Best for:** Personal finance, habits/resolutions, health/fitness, travel, journaling, social, consumer mobile.
- **Structure:** **Daylight-first / warm tactile surface by default** (unless night-mode domain like astronomy/sleep). Generous breathing room, calm editorial typography, ONE iconic living focal view (e.g., radial progress ring, calm Today agenda, live flight card), native bottom tab bar (`role="tablist"`), pull-to-refresh (`scroll refresh=reload`), native swipe actions (`delete=`, `swiperight`), multi-detent modal sheets (`navigationPresentation="modal" navigationDetent="medium large"`), and human consumer copy (**zero developer jargon** like `"Saved on device"`, `"Local Mode"`, or `"5-stage pipeline"`).

### Topology G — Native macOS 27 / Desktop Pro App
- **Best for:** Desktop-first tools targeting macOS/Windows/Linux.
- **Structure:** Unified titlebar (`"display_override": ["window-controls-overlay"]` + `env(titlebar-area-...)`), automatic Settings window (`link href="/settings" aria-keyshortcuts="Meta+,"`), secondary windows (`target="compose"`), native menu bar & shortcuts (`-exact-menu`, optional `-exact-menu="status"` tray app), unsaved indicator (`head edited=dirty`), and two-finger trackpad `historyswipe`.

## 2. Complete End-to-End User Flows (Kill "State Machine Theater")
Every product must deliver **≥ 3 complete, genuinely useful end-to-end user journeys** backed by real Convex persistence and real client logic:
1. **Create / Author / Import Journey:** Full multi-field creation or inline authoring (not just a 1-click dummy row) with validation, live preview/cost calculation, optimistic or loading feedback, and immediate persistence across page reload.
2. **Deep Manipulation / Core Work Journey:** Real editing, reordering (`reorderGroup`), scrubbing/compositing, querying/filtering/sorting, branching/forking, or interactive domain computation that visibly changes outputs, math, and state.
3. **Power-User / Navigation / Recovery Journey:** Working `⌘K` command palette that actually executes commands & jumps to records; real search & multi-facet filters; real inline undo or confirmation on destructive delete; real shareable permalink / export artifact; and authentic error → retry, empty-state → create, and HTTP `404` / missing-record recovery flows.

### Zero Dead Chrome Rule (P0)
- **Every visible interactive element** (every nav link, sidebar item, tab, filter pill, sort header, `⌘K` button, search input, toggle, settings control, export/copy button, and CTA) MUST execute a real, observable action.
- If a feature is out of scope, **do not draw a fake button or dead tab for it.**
- **Zero fake disclaimers:** Never render `"Simulated"`, `"Mock"`, `"Demo only"`, `"Sample data"`, `"Preview workspace"`, `"Fake"`, or `"Placeholder"` in visible UI copy.

## 3. Authentic Native Platform Craft (iOS 27, iPhone Duo, macOS 27, Android M3E)
Use Exact's real native idioms so native builds never look like a web dashboard trapped in a WebView:
- **iOS 27 Liquid Glass & Navigation:**
  - Use `backgroundMaterial="glass"` + `-exact-glass-tint` + `glassGroup=<points>` (NEVER `backdrop-filter` alone for iOS glass, and NEVER put `background-color` on the same node as `backgroundMaterial`).
  - Use native `buttonStyle="glass"` / `"prominent-glass"` header bar capsules; keep native buttons native (don't slap raw `background-color` on a `button` unless opting out with `appearance="none"`).
  - Use `rel="search"` on a search tab for iOS 27's detached native `UISearchTab`, `navigationTabAccessory="now-playing"` for floating glass mini-bar accessories, `navigationSource="card-id"` for iOS zoom / Android Material container transforms, `tip="…"` for native TipKit onboarding, and `listStyle="inset-grouped"` / `listStyle="plain"` with `delete=` and `scroll refresh=reload`.
- **iPhone Duo Foldables (Mandatory for all iOS apps & games):**
  - Read `exactViewport()` and CSS `env(viewport-segment-left 1 0)` / `env(viewport-segment-top 0 1)` for book-fold (dual-column split across the hinge — zero content straddling the crease) and laptop-fold (viewport/canvas on top segment `0 0`, tactile controls/inspector on bottom segment `0 1`).
  - **Unfolded Top-Right Safe-Area Clearance (Hardware Rule):** On unfolded iPhone Duo, the system clock + Wi-Fi indicator occupies the top-right corner. Keep top-right floating pills/buttons inset clear of that cluster using safe-area + trailing margin on wide unfolded viewports.
- **Android Material 3 Expressive:**
  - Respect dynamic color (`AccentColor`), tactile ripples, modal bottom sheets with detents, Material container transforms (`navigationSource`), predictive Back (`::view-transition-old`), and adaptive `maskable` + `monochrome` launcher icons.
  - Remember Android's top app bar omits `role="status"` readouts and pressable subtitles inside `header` — place essential live status cleanly below `header` or use `navigationBar="none"`.

## 4. High-Value SEO, AEO, GEO & WebMCP (Zero Thin Filler!)
- **Ship ONLY routes that earn real user & search intent** (e.g., `/`, `/pricing`, `/docs`, `/compare/<real-competitor>`, `/<entity>/<slug>`). **Never generate thin, templated filler pages** just to pad a route count.
- **Per-Route Metadata & Real Status Codes:** Every public route sets `head title=… description=… image=… canonical=…`; missing detail routes return `head status=404`. Put structured JSON-LD (`SoftwareApplication`, `FAQPage`, `Product`) in `app.json` → `host.web.head`.
- **AEO / GEO Assistant Readiness:**
  - Ship crisp `/robots.txt`, `/sitemap.xml` (auto-generated by Exact with `app.origin`), and `/llms.txt` indexing real documentation & specs in clean markdown.
  - Include an accessible, candid plain-text product transcript (pricing, specs, capabilities, AND honest limits — like `boat.dev`) so assistants and screen readers get ground-truth facts without marketing spin.
- **WebMCP & App Intents:** Declare key read/write actions with Exact's `tool` syntax (`tool search reads "…" = …`) and `app.json` `intents.tools` so browser agents and Siri/Shortcuts can invoke the app natively.
