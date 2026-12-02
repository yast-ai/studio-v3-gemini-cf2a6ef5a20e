export type ProductType = "website" | "native_app" | "ai_agent" | "gpu_game";
export type PlanTier = "lite" | "factory";
export type ReleaseStage = "drafting" | "staging" | "production" | "healing";
export type PatchKind = "bug_fix" | "security_cve" | "ux_improvement";
export type PatchSeverity = "critical" | "high" | "medium";
export type PatchStatus = "pending" | "shipped" | "rolled_back" | "rejected";

export interface DiffLineSeed {
  op: "ctx" | "add" | "del";
  oldLine: number;
  newLine: number;
  text: string;
}

export interface CheckItemSeed {
  name: string;
  durationMs: number;
  passed: boolean;
}

export interface StudioAppSeed {
  slug: string;
  name: string;
  prompt: string;
  productType: ProductType;
  plan: PlanTier;
  stage: ReleaseStage;
  version: string;
  platforms: string[];
  uptime: string;
  lastDeployAt: string;
  archived: boolean;
  createdAt: number;
  updatedAt: number;
}

export interface FactoryPatchSeed {
  patchKey: string;
  appSlug: string;
  appName: string;
  kind: PatchKind;
  severity: PatchSeverity;
  status: PatchStatus;
  title: string;
  summary: string;
  traceId: string;
  traceExcerpt: string;
  branch: string;
  filePath: string;
  diffLines: DiffLineSeed[];
  checks: CheckItemSeed[];
  versionFrom: string;
  versionTo: string;
  createdAt: number;
  updatedAt: number;
}

export interface AuditEventSeed {
  eventKey: string;
  appSlug: string;
  actor: string;
  action: string;
  detail: string;
  createdAt: number;
}

export const ALL_PLATFORMS = [
  "web",
  "ios",
  "android",
  "macos",
  "linux",
  "windows",
  "api",
  "cli",
  "typescript-sdk",
  "mcp",
  "claude-plugin",
  "codex-plugin",
] as const;

const BASE_TIME = 1796240000000;

export const INITIAL_APPS: StudioAppSeed[] = [
  {
    slug: "meridian-docs",
    name: "Meridian Cloud",
    prompt:
      "Documentation, status console, and interactive API playground for a low-latency distributed Postgres engine.",
    productType: "website",
    plan: "factory",
    stage: "healing",
    version: "v2.4.1",
    platforms: ["web", "api", "cli", "typescript-sdk", "mcp", "claude-plugin", "codex-plugin"],
    uptime: "99.99%",
    lastDeployAt: "18m ago",
    archived: false,
    createdAt: BASE_TIME - 86400000 * 14,
    updatedAt: BASE_TIME - 1080000,
  },
  {
    slug: "ledger-duo",
    name: "Ledger Field",
    prompt:
      "Offline-first expense and mileage ledger built for iOS 27 Liquid Glass, iPhone Duo book fold, macOS, and Android.",
    productType: "native_app",
    plan: "factory",
    stage: "healing",
    version: "v3.1.0",
    platforms: ["web", "ios", "android", "macos", "windows", "linux", "api", "cli"],
    uptime: "99.97%",
    lastDeployAt: "42m ago",
    archived: false,
    createdAt: BASE_TIME - 86400000 * 11,
    updatedAt: BASE_TIME - 2520000,
  },
  {
    slug: "sentinel-mcp",
    name: "Sentinel Triage",
    prompt:
      "Autonomous incident triage agent exposing REST, CLI, TypeScript SDK, MCP tools, and Claude/Codex plugins.",
    productType: "ai_agent",
    plan: "factory",
    stage: "production",
    version: "v1.9.4",
    platforms: [
      "web",
      "ios",
      "android",
      "macos",
      "linux",
      "windows",
      "api",
      "cli",
      "typescript-sdk",
      "mcp",
      "claude-plugin",
      "codex-plugin",
    ],
    uptime: "99.98%",
    lastDeployAt: "2h ago",
    archived: false,
    createdAt: BASE_TIME - 86400000 * 9,
    updatedAt: BASE_TIME - 7200000,
  },
  {
    slug: "apex-drift",
    name: "Apex Drift GPU",
    prompt:
      "Native Exact GPU canyon time-trial racer with Rapier 3D chassis physics, WebGPU/Metal PBR materials, and global ghosts.",
    productType: "gpu_game",
    plan: "factory",
    stage: "staging",
    version: "v0.8.2",
    platforms: ["web", "ios", "android", "macos", "windows", "linux"],
    uptime: "99.95%",
    lastDeployAt: "4h ago",
    archived: false,
    createdAt: BASE_TIME - 86400000 * 6,
    updatedAt: BASE_TIME - 14400000,
  },
  {
    slug: "folio-press",
    name: "Folio Press",
    prompt:
      "Minimal publishing site and RSS newsletter studio with clean typography and instant web + desktop authoring.",
    productType: "website",
    plan: "lite",
    stage: "production",
    version: "v1.2.0",
    platforms: ["web", "macos", "api", "cli"],
    uptime: "99.99%",
    lastDeployAt: "1d ago",
    archived: false,
    createdAt: BASE_TIME - 86400000 * 4,
    updatedAt: BASE_TIME - 86400000,
  },
];

export const INITIAL_PATCHES: FactoryPatchSeed[] = [
  {
    patchKey: "FAC-418",
    appSlug: "sentinel-mcp",
    appName: "Sentinel Triage",
    kind: "security_cve",
    severity: "critical",
    status: "pending",
    title: "Patch bearer token leak in MCP redirect header forwarding",
    summary:
      "Factory detected CVE-2026-41892 during live header audit: cross-origin 302 redirects on webhook replay preserved Authorization headers. Stripped sensitive headers on origin change and added regression assertion.",
    traceId: "CVE-2026-41892",
    traceExcerpt:
      "WARN mcp/relay.ts:114 Authorization header propagated across redirect boundary (origin mismatch: hooks.sentinel.dev -> cdn.partner.io)",
    branch: "factory/cve-41892-strip-auth-redirect",
    filePath: "packages/backend/convex/mcpRelay.ts",
    diffLines: [
      { op: "ctx", oldLine: 109, newLine: 109, text: "export async function forwardWebhook(target: URL, token: string) {" },
      { op: "ctx", oldLine: 110, newLine: 110, text: "  const headers = new Headers({ 'Content-Type': 'application/json' });" },
      { op: "del", oldLine: 111, newLine: 111, text: "  headers.set('Authorization', `Bearer ${token}`);" },
      { op: "del", oldLine: 112, newLine: 112, text: "  return fetch(target.href, { method: 'POST', headers, redirect: 'follow' });" },
      { op: "add", oldLine: 111, newLine: 111, text: "  if (target.origin === TRUSTED_RELAY_ORIGIN) {" },
      { op: "add", oldLine: 112, newLine: 112, text: "    headers.set('Authorization', `Bearer ${token}`);" },
      { op: "add", oldLine: 113, newLine: 113, text: "  }" },
      { op: "add", oldLine: 114, newLine: 114, text: "  return fetch(target.href, { method: 'POST', headers, redirect: 'manual' });" },
      { op: "ctx", oldLine: 113, newLine: 115, text: "}" },
    ],
    checks: [
      { name: "tsc --noEmit", durationMs: 840, passed: true },
      { name: "cve-regression-suite", durationMs: 1420, passed: true },
      { name: "mcp-conformance", durationMs: 910, passed: true },
      { name: "verify web 1440+390", durationMs: 2150, passed: true },
    ],
    versionFrom: "v1.9.4",
    versionTo: "v1.9.5",
    createdAt: BASE_TIME - 960000,
    updatedAt: BASE_TIME - 960000,
  },
  {
    patchKey: "FAC-417",
    appSlug: "ledger-duo",
    appName: "Ledger Field",
    kind: "bug_fix",
    severity: "high",
    status: "pending",
    title: "Clear iPhone Duo book-fold hinge and unfolded top-right clock cluster",
    summary:
      "Telemetry showed 14.2% mis-taps on the unfolded Duo Save button where it collided with the iOS 27 top-right status cluster, plus receipt inspector text crossing the 34pt book hinge.",
    traceId: "IOS-DUO-2704",
    traceExcerpt:
      "UI_GEOMETRY_OVERLAP pane#inspector intersects hinge rect [402..436] in horizontalViewportSegments=2; button#save collides with top-right clock inset",
    branch: "factory/duo-hinge-safe-area",
    filePath: "apps/apps/app.contract",
    diffLines: [
      { op: "ctx", oldLine: 214, newLine: 214, text: "derive book = viewport.horizontalViewportSegments == 2" },
      { op: "del", oldLine: 215, newLine: 215, text: "column position=\"absolute\" top=0 bottom=0 left=\"50%\" width=\"50%\" padding=16" },
      { op: "add", oldLine: 215, newLine: 215, text: "column position=\"absolute\" top=0 bottom=0" },
      { op: "add", oldLine: 216, newLine: 216, text: "  left=(book ? \"env(viewport-segment-left 1 0)\" : \"50%\")" },
      { op: "add", oldLine: 217, newLine: 217, text: "  width=(book ? \"env(viewport-segment-width 1 0)\" : \"50%\")" },
      { op: "add", oldLine: 218, newLine: 218, text: "  padding-right=\"max(24px, env(safe-area-inset-right))\"" },
      { op: "ctx", oldLine: 216, newLine: 219, text: "  ReceiptInspector(selected=activeReceipt)" },
    ],
    checks: [
      { name: "forma check .", durationMs: 310, passed: true },
      { name: "contract build app.contract", durationMs: 520, passed: true },
      { name: "duo-book-820x850-layout", durationMs: 1640, passed: true },
      { name: "verify web + ios", durationMs: 2890, passed: true },
    ],
    versionFrom: "v3.1.0",
    versionTo: "v3.1.1",
    createdAt: BASE_TIME - 2200000,
    updatedAt: BASE_TIME - 2200000,
  },
  {
    patchKey: "FAC-416",
    appSlug: "meridian-docs",
    appName: "Meridian Cloud",
    kind: "ux_improvement",
    severity: "medium",
    status: "pending",
    title: "Restore instant keyboard focus and Enter-to-run on API search bar",
    summary:
      "Live session heatmaps showed 38% of desktop developers pressing `/` or `Cmd+K` then immediately typing a SQL query before the search modal mounted. Pre-wired combobox autofocus and direct query jump.",
    traceId: "UX-BEHAVIOR-884",
    traceExcerpt:
      "BEHAVIOR_SIGNAL dropoff=38.4% on /docs search: keydown '/' dropped 210ms before input mount; p75 time-to-first-query 2.4s -> 0.3s",
    branch: "factory/ux-instant-combobox-focus",
    filePath: "apps/apps/app.contract",
    diffLines: [
      { op: "ctx", oldLine: 88, newLine: 88, text: "dialog id=\"cmd-palette\" closedby=\"any\"" },
      { op: "del", oldLine: 89, newLine: 89, text: "  input id=\"cmd-input\" value=query input=editQuery placeholder=\"Search docs\"" },
      { op: "add", oldLine: 89, newLine: 89, text: "  input id=\"cmd-input\" role=\"combobox\" autofocus=true value=query input=editQuery" },
      { op: "add", oldLine: 90, newLine: 90, text: "    aria-expanded=(hits.length > 0) aria-controls=\"cmd-list\" key=paletteKey" },
      { op: "add", oldLine: 91, newLine: 91, text: "    placeholder=\"Jump to endpoint, guide, or SQL error code...\"" },
      { op: "ctx", oldLine: 90, newLine: 92, text: "  column id=\"cmd-list\" role=\"listbox\"" },
    ],
    checks: [
      { name: "contract build app.contract", durationMs: 490, passed: true },
      { name: "combobox-a11y-audit", durationMs: 720, passed: true },
      { name: "verify web 1440+390", durationMs: 1980, passed: true },
    ],
    versionFrom: "v2.4.1",
    versionTo: "v2.4.2",
    createdAt: BASE_TIME - 4100000,
    updatedAt: BASE_TIME - 4100000,
  },
  {
    patchKey: "FAC-415",
    appSlug: "apex-drift",
    appName: "Apex Drift GPU",
    kind: "bug_fix",
    severity: "high",
    status: "pending",
    title: "Enable Rapier CCD on apex chassis collider to stop barrier tunneling at 240 km/h",
    summary:
      "Physics telemetry from high-speed canyon hairpins logged 0.7% wall pass-through on frames above 66 m/s. Enabled continuous collision detection (CCD) and locked a Rust regression invariant.",
    traceId: "RAPIER-CCD-912",
    traceExcerpt:
      "PHYSICS_INVARIANT_FAIL chassis_x=18.42 exceeded guardrail_x=17.80 at dt=0.0167s speed=68.4m/s (ccd=false)",
    branch: "factory/rapier-ccd-guardrail",
    filePath: "apps/apps/logic/src/world.rs",
    diffLines: [
      { op: "ctx", oldLine: 142, newLine: 142, text: "let chassis = Body::dynamic()" },
      { op: "ctx", oldLine: 143, newLine: 143, text: "    .translation(spawn_pos)" },
      { op: "del", oldLine: 144, newLine: 144, text: "    .linear_damping(0.35);" },
      { op: "add", oldLine: 144, newLine: 144, text: "    .linear_damping(0.35)" },
      { op: "add", oldLine: 145, newLine: 145, text: "    .ccd_enabled(true);" },
      { op: "ctx", oldLine: 145, newLine: 146, text: "world.add_body(chassis, Collider::cuboid(0.95, 0.42, 2.15));" },
    ],
    checks: [
      { name: "cargo test --release", durationMs: 3120, passed: true },
      { name: "rapier-ccd-invariant", durationMs: 640, passed: true },
      { name: "exact web-build gpu", durationMs: 2450, passed: true },
    ],
    versionFrom: "v0.8.2",
    versionTo: "v0.8.3",
    createdAt: BASE_TIME - 6800000,
    updatedAt: BASE_TIME - 6800000,
  },
];

export const INITIAL_AUDIT_EVENTS: AuditEventSeed[] = [
  {
    eventKey: "EVT-104",
    appSlug: "sentinel-mcp",
    actor: "Factory Agent",
    action: "patch.opened",
    detail: "Opened FAC-418 (CVE-2026-41892) with 4/4 passing checks.",
    createdAt: BASE_TIME - 960000,
  },
  {
    eventKey: "EVT-103",
    appSlug: "ledger-duo",
    actor: "Factory Agent",
    action: "patch.opened",
    detail: "Opened FAC-417 fixing iPhone Duo hinge overlap and top-right safe area.",
    createdAt: BASE_TIME - 2200000,
  },
  {
    eventKey: "EVT-102",
    appSlug: "meridian-docs",
    actor: "Factory Agent",
    action: "patch.opened",
    detail: "Opened FAC-416 from live behavior dropoff telemetry on docs search.",
    createdAt: BASE_TIME - 4100000,
  },
  {
    eventKey: "EVT-101",
    appSlug: "folio-press",
    actor: "Founder",
    action: "deploy.shipped",
    detail: "Shipped v1.2.0 to Web, macOS, REST API, and CLI on Lite ($5/mo).",
    createdAt: BASE_TIME - 86400000,
  },
];

export function bumpPatchVersion(version: string): string {
  const m = /^v?(\d+)\.(\d+)\.(\d+)$/.exec(version.trim());
  if (!m) return "v1.0.1";
  return `v${m[1]}.${m[2]}.${Number(m[3]) + 1}`;
}

export function slugify(input: string): string {
  const cleaned = input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 36);
  return cleaned || "studio-app";
}
