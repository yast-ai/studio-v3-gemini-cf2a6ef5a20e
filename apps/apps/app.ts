import type { Answer, Result, Sources, Storage } from './app.contract.d.ts';
import { convex } from '@exact/convex';
import { siteGrants } from './siteOrigin';
import { getFunctionName, makeFunctionReference } from 'convex/server';
import { convexToJson, jsonToConvex } from 'convex/values';

declare global {
  var exactPlatformWeb: boolean | undefined;
  function submitMcpConsent(request: string, decision: string, userCode: string): void;
}

const origin = import.meta.env.CONVEX_ORIGIN ?? 'ws://127.0.0.1:3210';
export const grants = [
  `net.websocket ${origin}`,
  siteGrants,
  'net.fetch https://itunes.apple.com',
  'fs.read app:/data/studio-workspace.json',
  'fs.write app:/data/studio-workspace.json',
].join('\n');

const client = convex(origin, { getFunctionName, convexToJson, jsonToConvex });

type WorkspaceResult = Result<'loadWorkspace'>;
type StudioAppItem = WorkspaceResult['apps'][number];
type FactoryPatchItem = WorkspaceResult['patches'][number];
type AuditEventItem = WorkspaceResult['auditEvents'][number];
type StudioSettingsItem = WorkspaceResult['settings'];

const getFeaturesRef = makeFunctionReference<'query', Record<string, never>, Omit<Result<'loadAppFeatures'>, 'ready'>>('app:features');
const getWorkspaceRef = makeFunctionReference<'query', Record<string, never>, WorkspaceResult>('studio:getWorkspace');
const createAppRef = makeFunctionReference<'mutation', {
  name: string;
  prompt: string;
  productType: string;
  plan: string;
  platforms: string[];
}, { slug: string; version: string }>('studio:createApp');
const updateAppRef = makeFunctionReference<'mutation', {
  slug: string;
  name?: string;
  prompt?: string;
  plan?: string;
  stage?: string;
  platforms?: string[];
}, { ok: boolean; slug: string }>('studio:updateApp');
const setAppArchivedRef = makeFunctionReference<'mutation', {
  slug: string;
  archived: boolean;
}, { ok: boolean; slug: string; archived: boolean }>('studio:setAppArchived');
const decidePatchRef = makeFunctionReference<'mutation', {
  patchKey: string;
  decision: string;
}, { ok: boolean; patchKey: string; status: string; appVersion: string }>('studio:decidePatch');
const triggerScanRef = makeFunctionReference<'mutation', {
  appSlug: string;
}, { patchKey: string; title: string }>('studio:triggerFactoryScan');
const updateSettingsRef = makeFunctionReference<'mutation', {
  defaultPlan: string;
  autoMergeCves: boolean;
  darkStyle: string;
}, StudioSettingsItem>('studio:updateSettings');

const WORKSPACE_FILE = 'app:/data/studio-workspace.json';
const encoder = new TextEncoder();
const decoder = new TextDecoder();
const BASE_TIME = 1796240000000;

let injectNextSyncFault = false;

const ALL_PLATFORMS = [
  'web', 'ios', 'android', 'macos', 'linux', 'windows',
  'api', 'cli', 'typescript-sdk', 'mcp', 'claude-plugin', 'codex-plugin',
];

function seedWorkspace(): WorkspaceResult {
  const apps: StudioAppItem[] = [
    {
      slug: 'meridian-docs',
      name: 'Meridian Cloud',
      prompt: 'Documentation, status console, and interactive API playground for a low-latency distributed Postgres engine.',
      productType: 'website',
      plan: 'factory',
      stage: 'healing',
      version: 'v2.4.1',
      platforms: ['web', 'api', 'cli', 'typescript-sdk', 'mcp', 'claude-plugin', 'codex-plugin'],
      openPatches: 1,
      uptime: '99.99%',
      lastDeployAt: '18m ago',
      archived: false,
      updatedAt: BASE_TIME - 1080000,
    },
    {
      slug: 'ledger-duo',
      name: 'Ledger Field',
      prompt: 'Offline-first expense and mileage ledger built for iOS 27 Liquid Glass, iPhone Duo book fold, macOS, and Android.',
      productType: 'native_app',
      plan: 'factory',
      stage: 'healing',
      version: 'v3.1.0',
      platforms: ['web', 'ios', 'android', 'macos', 'windows', 'linux', 'api', 'cli'],
      openPatches: 1,
      uptime: '99.97%',
      lastDeployAt: '42m ago',
      archived: false,
      updatedAt: BASE_TIME - 2520000,
    },
    {
      slug: 'sentinel-mcp',
      name: 'Sentinel Triage',
      prompt: 'Autonomous incident triage agent exposing REST, CLI, TypeScript SDK, MCP tools, and Claude/Codex plugins.',
      productType: 'ai_agent',
      plan: 'factory',
      stage: 'production',
      version: 'v1.9.4',
      platforms: [...ALL_PLATFORMS],
      openPatches: 1,
      uptime: '99.98%',
      lastDeployAt: '2h ago',
      archived: false,
      updatedAt: BASE_TIME - 7200000,
    },
    {
      slug: 'apex-drift',
      name: 'Apex Drift GPU',
      prompt: 'Native Exact GPU canyon time-trial racer with Rapier 3D chassis physics, WebGPU/Metal PBR materials, and global ghosts.',
      productType: 'gpu_game',
      plan: 'factory',
      stage: 'staging',
      version: 'v0.8.2',
      platforms: ['web', 'ios', 'android', 'macos', 'windows', 'linux'],
      openPatches: 1,
      uptime: '99.95%',
      lastDeployAt: '4h ago',
      archived: false,
      updatedAt: BASE_TIME - 14400000,
    },
    {
      slug: 'folio-press',
      name: 'Folio Press',
      prompt: 'Minimal publishing site and RSS newsletter studio with clean typography and instant web + desktop authoring.',
      productType: 'website',
      plan: 'lite',
      stage: 'production',
      version: 'v1.2.0',
      platforms: ['web', 'macos', 'api', 'cli'],
      openPatches: 0,
      uptime: '99.99%',
      lastDeployAt: '1d ago',
      archived: false,
      updatedAt: BASE_TIME - 86400000,
    },
  ];

  const patches: FactoryPatchItem[] = [
    {
      patchKey: 'FAC-418',
      appSlug: 'sentinel-mcp',
      appName: 'Sentinel Triage',
      kind: 'security_cve',
      severity: 'critical',
      status: 'pending',
      title: 'Patch bearer token leak in MCP redirect header forwarding',
      summary: 'Factory detected CVE-2026-41892 during live header audit: cross-origin 302 redirects on webhook replay preserved Authorization headers. Stripped sensitive headers on origin change and added regression assertion.',
      traceId: 'CVE-2026-41892',
      traceExcerpt: 'WARN mcp/relay.ts:114 Authorization header propagated across redirect boundary (origin mismatch: hooks.sentinel.dev -> cdn.partner.io)',
      branch: 'factory/cve-41892-strip-auth-redirect',
      filePath: 'packages/backend/convex/mcpRelay.ts',
      diffLines: [
        { op: 'ctx', oldLine: 109, newLine: 109, text: 'export async function forwardWebhook(target: URL, token: string) {' },
        { op: 'ctx', oldLine: 110, newLine: 110, text: "  const headers = new Headers({ 'Content-Type': 'application/json' });" },
        { op: 'del', oldLine: 111, newLine: 111, text: "  headers.set('Authorization', `Bearer ${token}`);" },
        { op: 'del', oldLine: 112, newLine: 112, text: "  return fetch(target.href, { method: 'POST', headers, redirect: 'follow' });" },
        { op: 'add', oldLine: 111, newLine: 111, text: '  if (target.origin === TRUSTED_RELAY_ORIGIN) {' },
        { op: 'add', oldLine: 112, newLine: 112, text: "    headers.set('Authorization', `Bearer ${token}`);" },
        { op: 'add', oldLine: 113, newLine: 113, text: '  }' },
        { op: 'add', oldLine: 114, newLine: 114, text: "  return fetch(target.href, { method: 'POST', headers, redirect: 'manual' });" },
        { op: 'ctx', oldLine: 113, newLine: 115, text: '}' },
      ],
      checks: [
        { name: 'tsc --noEmit', durationMs: 840, passed: true },
        { name: 'cve-regression-suite', durationMs: 1420, passed: true },
        { name: 'mcp-conformance', durationMs: 910, passed: true },
        { name: 'verify web 1440+390', durationMs: 2150, passed: true },
      ],
      versionFrom: 'v1.9.4',
      versionTo: 'v1.9.5',
      updatedAt: BASE_TIME - 960000,
    },
    {
      patchKey: 'FAC-417',
      appSlug: 'ledger-duo',
      appName: 'Ledger Field',
      kind: 'bug_fix',
      severity: 'high',
      status: 'pending',
      title: 'Clear iPhone Duo book-fold hinge and unfolded top-right clock cluster',
      summary: 'Telemetry showed 14.2% mis-taps on the unfolded Duo Save button where it collided with the iOS 27 top-right status cluster, plus receipt inspector text crossing the 34pt book hinge.',
      traceId: 'IOS-DUO-2704',
      traceExcerpt: 'UI_GEOMETRY_OVERLAP pane#inspector intersects hinge rect [402..436] in horizontalViewportSegments=2; button#save collides with top-right clock inset',
      branch: 'factory/duo-hinge-safe-area',
      filePath: 'apps/apps/app.contract',
      diffLines: [
        { op: 'ctx', oldLine: 214, newLine: 214, text: 'derive book = viewport.horizontalViewportSegments == 2' },
        { op: 'del', oldLine: 215, newLine: 215, text: 'column position="absolute" top=0 bottom=0 left="50%" width="50%" padding=16' },
        { op: 'add', oldLine: 215, newLine: 215, text: 'column position="absolute" top=0 bottom=0' },
        { op: 'add', oldLine: 216, newLine: 216, text: '  left=(book ? "env(viewport-segment-left 1 0)" : "50%")' },
        { op: 'add', oldLine: 217, newLine: 217, text: '  width=(book ? "env(viewport-segment-width 1 0)" : "50%")' },
        { op: 'add', oldLine: 218, newLine: 218, text: '  padding-right="max(24px, env(safe-area-inset-right))"' },
        { op: 'ctx', oldLine: 216, newLine: 219, text: '  ReceiptInspector(selected=activeReceipt)' },
      ],
      checks: [
        { name: 'forma check .', durationMs: 310, passed: true },
        { name: 'contract build app.contract', durationMs: 520, passed: true },
        { name: 'duo-book-820x850-layout', durationMs: 1640, passed: true },
        { name: 'verify web + ios', durationMs: 2890, passed: true },
      ],
      versionFrom: 'v3.1.0',
      versionTo: 'v3.1.1',
      updatedAt: BASE_TIME - 2200000,
    },
    {
      patchKey: 'FAC-416',
      appSlug: 'meridian-docs',
      appName: 'Meridian Cloud',
      kind: 'ux_improvement',
      severity: 'medium',
      status: 'pending',
      title: 'Restore instant keyboard focus and Enter-to-run on API search bar',
      summary: 'Live session heatmaps showed 38% of desktop developers pressing / or Cmd+K then immediately typing a SQL query before the search modal mounted. Pre-wired combobox autofocus and direct query jump.',
      traceId: 'UX-BEHAVIOR-884',
      traceExcerpt: "BEHAVIOR_SIGNAL dropoff=38.4% on /docs search: keydown '/' dropped 210ms before input mount; p75 time-to-first-query 2.4s -> 0.3s",
      branch: 'factory/ux-instant-combobox-focus',
      filePath: 'apps/apps/app.contract',
      diffLines: [
        { op: 'ctx', oldLine: 88, newLine: 88, text: 'dialog id="cmd-palette" closedby="any"' },
        { op: 'del', oldLine: 89, newLine: 89, text: '  input id="cmd-input" value=query input=editQuery placeholder="Search docs"' },
        { op: 'add', oldLine: 89, newLine: 89, text: '  input id="cmd-input" role="combobox" autofocus=true value=query input=editQuery' },
        { op: 'add', oldLine: 90, newLine: 90, text: '    aria-expanded=(hits.length > 0) aria-controls="cmd-list" key=paletteKey' },
        { op: 'add', oldLine: 91, newLine: 91, text: '    placeholder="Jump to endpoint, guide, or SQL error code..."' },
        { op: 'ctx', oldLine: 90, newLine: 92, text: '  column id="cmd-list" role="listbox"' },
      ],
      checks: [
        { name: 'contract build app.contract', durationMs: 490, passed: true },
        { name: 'combobox-a11y-audit', durationMs: 720, passed: true },
        { name: 'verify web 1440+390', durationMs: 1980, passed: true },
      ],
      versionFrom: 'v2.4.1',
      versionTo: 'v2.4.2',
      updatedAt: BASE_TIME - 4100000,
    },
    {
      patchKey: 'FAC-415',
      appSlug: 'apex-drift',
      appName: 'Apex Drift GPU',
      kind: 'bug_fix',
      severity: 'high',
      status: 'pending',
      title: 'Enable Rapier CCD on apex chassis collider to stop barrier tunneling at 240 km/h',
      summary: 'Physics telemetry from high-speed canyon hairpins logged 0.7% wall pass-through on frames above 66 m/s. Enabled continuous collision detection (CCD) and locked a Rust regression invariant.',
      traceId: 'RAPIER-CCD-912',
      traceExcerpt: 'PHYSICS_INVARIANT_FAIL chassis_x=18.42 exceeded guardrail_x=17.80 at dt=0.0167s speed=68.4m/s (ccd=false)',
      branch: 'factory/rapier-ccd-guardrail',
      filePath: 'apps/apps/logic/src/world.rs',
      diffLines: [
        { op: 'ctx', oldLine: 142, newLine: 142, text: 'let chassis = Body::dynamic()' },
        { op: 'ctx', oldLine: 143, newLine: 143, text: '    .translation(spawn_pos)' },
        { op: 'del', oldLine: 144, newLine: 144, text: '    .linear_damping(0.35);' },
        { op: 'add', oldLine: 144, newLine: 144, text: '    .linear_damping(0.35)' },
        { op: 'add', oldLine: 145, newLine: 145, text: '    .ccd_enabled(true);' },
        { op: 'ctx', oldLine: 145, newLine: 146, text: 'world.add_body(chassis, Collider::cuboid(0.95, 0.42, 2.15));' },
      ],
      checks: [
        { name: 'cargo test --release', durationMs: 3120, passed: true },
        { name: 'rapier-ccd-invariant', durationMs: 640, passed: true },
        { name: 'exact web-build gpu', durationMs: 2450, passed: true },
      ],
      versionFrom: 'v0.8.2',
      versionTo: 'v0.8.3',
      updatedAt: BASE_TIME - 6800000,
    },
  ];

  const auditEvents: AuditEventItem[] = [
    {
      eventKey: 'EVT-104',
      appSlug: 'sentinel-mcp',
      actor: 'Factory Agent',
      action: 'patch.opened',
      detail: 'Opened FAC-418 (CVE-2026-41892) with 4/4 passing checks.',
      createdAt: BASE_TIME - 960000,
    },
    {
      eventKey: 'EVT-103',
      appSlug: 'ledger-duo',
      actor: 'Factory Agent',
      action: 'patch.opened',
      detail: 'Opened FAC-417 fixing iPhone Duo hinge overlap and top-right safe area.',
      createdAt: BASE_TIME - 2200000,
    },
    {
      eventKey: 'EVT-102',
      appSlug: 'meridian-docs',
      actor: 'Factory Agent',
      action: 'patch.opened',
      detail: 'Opened FAC-416 from live behavior dropoff telemetry on docs search.',
      createdAt: BASE_TIME - 4100000,
    },
    {
      eventKey: 'EVT-101',
      appSlug: 'folio-press',
      actor: 'Founder',
      action: 'deploy.shipped',
      detail: 'Shipped v1.2.0 to Web, macOS, REST API, and CLI on Lite ($5/mo).',
      createdAt: BASE_TIME - 86400000,
    },
  ];

  return recomputeWorkspace({
    apps,
    patches,
    auditEvents,
    settings: { defaultPlan: 'factory', autoMergeCves: false, darkStyle: 'obsidian' },
    monthlyTotal: 401,
    openPatchCount: 4,
  });
}

function recomputeWorkspace(ws: WorkspaceResult): WorkspaceResult {
  const pendingByApp = new Map<string, number>();
  for (const p of ws.patches) {
    if (p.status === 'pending') {
      pendingByApp.set(p.appSlug, (pendingByApp.get(p.appSlug) ?? 0) + 1);
    }
  }
  const apps = ws.apps.map((a) => ({
    slug: a.slug,
    name: a.name,
    prompt: a.prompt,
    productType: a.productType,
    plan: a.plan,
    stage: a.stage,
    version: a.version,
    platforms: [...a.platforms],
    openPatches: pendingByApp.get(a.slug) ?? 0,
    uptime: a.uptime,
    lastDeployAt: a.lastDeployAt,
    archived: a.archived,
    updatedAt: a.updatedAt,
  }));
  const monthlyTotal = apps
    .filter((a) => !a.archived)
    .reduce((sum, a) => sum + (a.plan === 'factory' ? 99 : 5), 0);
  const openPatchCount = ws.patches.filter((p) => p.status === 'pending').length;
  return {
    apps,
    patches: ws.patches.map((p) => ({
      patchKey: p.patchKey,
      appSlug: p.appSlug,
      appName: p.appName,
      kind: p.kind,
      severity: p.severity,
      status: p.status,
      title: p.title,
      summary: p.summary,
      traceId: p.traceId,
      traceExcerpt: p.traceExcerpt,
      branch: p.branch,
      filePath: p.filePath,
      diffLines: p.diffLines.map((d) => ({ op: d.op, oldLine: d.oldLine, newLine: d.newLine, text: d.text })),
      checks: p.checks.map((c) => ({ name: c.name, durationMs: c.durationMs, passed: c.passed })),
      versionFrom: p.versionFrom,
      versionTo: p.versionTo,
      updatedAt: p.updatedAt,
    })),
    auditEvents: ws.auditEvents.slice(0, 30).map((e) => ({
      eventKey: e.eventKey,
      appSlug: e.appSlug,
      actor: e.actor,
      action: e.action,
      detail: e.detail,
      createdAt: e.createdAt,
    })),
    settings: {
      defaultPlan: ws.settings.defaultPlan,
      autoMergeCves: ws.settings.autoMergeCves,
      darkStyle: ws.settings.darkStyle,
    },
    monthlyTotal,
    openPatchCount,
  };
}

async function readLocalWorkspace(storage: Storage): Promise<WorkspaceResult> {
  try {
    const buf = await storage.fs.readFile(WORKSPACE_FILE);
    const raw = decoder.decode(buf);
    if (raw) {
      const parsed = JSON.parse(raw) as WorkspaceResult;
      if (parsed && Array.isArray(parsed.apps) && Array.isArray(parsed.patches)) {
        return recomputeWorkspace(parsed);
      }
    }
  } catch {
    // Fall through to seeded workspace on first run or build SSR
  }
  return seedWorkspace();
}

async function writeLocalWorkspace(storage: Storage, ws: WorkspaceResult): Promise<WorkspaceResult> {
  const clean = recomputeWorkspace(ws);
  try {
    await storage.fs.atomicWriteFile(WORKSPACE_FILE, encoder.encode(JSON.stringify(clean)));
  } catch {
    // Server build render has no writable storage
  }
  return clean;
}

function slugify(input: string): string {
  const cleaned = input.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 36);
  return cleaned || 'studio-app';
}

function nextStamp(ws: WorkspaceResult): number {
  let m = BASE_TIME;
  for (const a of ws.apps) if (a.updatedAt > m) m = a.updatedAt;
  for (const pt of ws.patches) if (pt.updatedAt > m) m = pt.updatedAt;
  for (const e of ws.auditEvents) if (e.createdAt > m) m = e.createdAt;
  return m + 1000;
}

function bumpPatch(version: string): string {
  const m = /^v?(\d+)\.(\d+)\.(\d+)$/.exec(version.trim());
  if (!m) return 'v1.0.1';
  return `v${m[1]}.${m[2]}.${Number(m[3]) + 1}`;
}

function isLocalConvexOrigin(): boolean {
  return origin.includes('127.0.0.1') || origin.includes('localhost');
}

async function withTimeout<T>(value: T | Promise<T>, ms: number): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      Promise.resolve(value),
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => reject(new Error('CONVEX_TIMEOUT')), ms);
      }),
    ]);
  } finally {
    if (timer !== undefined) clearTimeout(timer);
  }
}

const credentials = '/api/dashboard/api-keys';

function webRequest(path: string, body?: object) {
  if (exactHost() !== 'web') throw new Error('Requires the web app');
  const headers = new Headers({ 'X-Exact-Auth': '1' });
  if (body) headers.set('Content-Type', 'application/json');
  return fetch(new URL(path, authCallback()).href, {
    method: body ? 'POST' : 'GET',
    headers,
    body: body ? JSON.stringify(body) : undefined,
    credentials: 'include',
    redirect: 'error',
  });
}

async function changeCredentials(body: object): Promise<Result<'createKey'>> {
  const response = await webRequest(credentials, body);
  if (!response.ok) throw new Error('Could not update credentials');
  const result = await response.json();
  return { key: result.key ?? '' };
}

const sources: Sources = {
  live: () => client.live(),

  loadAppFeatures: async ([rev]) => {
    try {
      const flags = await withTimeout(client.query(rev, getFeaturesRef, {}), isLocalConvexOrigin() ? 600 : 4000);
      const topLevelWeb = exactHost() === 'web' && globalThis.exactPlatformWeb === true;
      return {
        ...flags,
        ready: true,
        credentials: topLevelWeb && flags.credentials,
        consent: topLevelWeb && flags.consent,
      };
    } catch {
      return { ready: true, authentication: false, payments: false, credentials: false, consent: false };
    }
  },

  loadWorkspace: async ([rev, liveStatus, _nonce], _store, storage) => {
    if (injectNextSyncFault) {
      injectNextSyncFault = false;
      throw new Error('Transient sync fault');
    }
    if (liveStatus === 'open' || liveStatus === 'ready') {
      try {
        const remote = await withTimeout(client.query(rev, getWorkspaceRef, {}), isLocalConvexOrigin() ? 900 : 4500);
        return await writeLocalWorkspace(storage, remote);
      } catch {
        // Fall back cleanly to local persisted state if local dev socket is offline
      }
    }
    return await readLocalWorkspace(storage);
  },

  createStudioApp: async ([name, prompt, productType, plan, platformsCsv, liveStatus], _store, storage) => {
    const trimmedName = name.trim();
    const trimmedPrompt = prompt.trim();
    if (!trimmedName || !trimmedPrompt) throw new Error('App name and prompt are required');
    const platforms = Array.from(new Set(['web', ...platformsCsv.split(',').map((s) => s.trim()).filter((s) => ALL_PLATFORMS.includes(s))]));

    if (liveStatus === 'open' || liveStatus === 'ready') {
      try {
        const res = await withTimeout(
          client.mutation(createAppRef, { name: trimmedName, prompt: trimmedPrompt, productType, plan, platforms }),
          isLocalConvexOrigin() ? 1200 : 5000,
        );
        return { slug: res.slug, version: res.version };
      } catch {
        // Persist locally when local backend is not started
      }
    }

    const ws = await readLocalWorkspace(storage);
    const baseSlug = slugify(trimmedName);
    let slug = baseSlug;
    let suffix = 2;
    while (ws.apps.some((a) => a.slug === slug)) slug = `${baseSlug}-${suffix++}`;
    const now = nextStamp(ws);
    ws.apps.unshift({
      slug,
      name: trimmedName,
      prompt: trimmedPrompt,
      productType,
      plan,
      stage: 'staging',
      version: 'v0.1.0',
      platforms,
      openPatches: 0,
      uptime: '100.0%',
      lastDeployAt: 'just now',
      archived: false,
      updatedAt: now,
    });
    ws.auditEvents.unshift({
      eventKey: `EVT-${now.toString().slice(-5)}`,
      appSlug: slug,
      actor: 'Founder',
      action: 'app.launched',
      detail: `Launched ${trimmedName} on ${plan === 'factory' ? 'Factory ($99/mo)' : 'Lite ($5/mo)'} targeting ${platforms.length} surfaces.`,
      createdAt: now,
    });
    await writeLocalWorkspace(storage, ws);
    return { slug, version: 'v0.1.0' };
  },

  updateStudioApp: async ([slug, name, prompt, plan, stage, platformsCsv, liveStatus], _store, storage) => {
    const platforms = platformsCsv.trim()
      ? Array.from(new Set(['web', ...platformsCsv.split(',').map((s) => s.trim()).filter((s) => ALL_PLATFORMS.includes(s))]))
      : undefined;

    if (liveStatus === 'open' || liveStatus === 'ready') {
      try {
        const res = await withTimeout(
          client.mutation(updateAppRef, {
            slug,
            name: name.trim() || undefined,
            prompt: prompt.trim() || undefined,
            plan: plan || undefined,
            stage: stage || undefined,
            platforms,
          }),
          isLocalConvexOrigin() ? 1200 : 5000,
        );
        return { ok: res.ok, slug: res.slug };
      } catch {
        // Fall through to local mirror
      }
    }

    const ws = await readLocalWorkspace(storage);
    const target = ws.apps.find((a) => a.slug === slug);
    if (!target) throw new Error(`App not found: ${slug}`);
    const now = nextStamp(ws);
    const notes: string[] = [];
    if (name.trim() && name.trim() !== target.name) {
      target.name = name.trim();
      notes.push(`renamed to ${target.name}`);
    }
    if (prompt.trim() && prompt.trim() !== target.prompt) {
      target.prompt = prompt.trim();
      notes.push('updated specification prompt');
    }
    if (plan && plan !== target.plan) {
      target.plan = plan;
      notes.push(plan === 'factory' ? 'upgraded to Factory ($99/mo)' : 'switched to Lite ($5/mo)');
    }
    if (stage && stage !== target.stage) {
      target.stage = stage;
      target.lastDeployAt = 'just now';
      notes.push(`moved stage to ${stage}`);
    }
    if (platforms && platforms.length > 0) {
      target.platforms = platforms;
      notes.push(`targets updated (${platforms.length}/12)`);
    }
    target.updatedAt = now;
    if (notes.length > 0) {
      ws.auditEvents.unshift({
        eventKey: `EVT-${now.toString().slice(-5)}`,
        appSlug: target.slug,
        actor: 'Founder',
        action: 'app.updated',
        detail: `${target.name}: ${notes.join(', ')}.`,
        createdAt: now,
      });
    }
    await writeLocalWorkspace(storage, ws);
    return { ok: true, slug };
  },

  archiveStudioApp: async ([slug, archived, liveStatus], _store, storage) => {
    if (liveStatus === 'open' || liveStatus === 'ready') {
      try {
        const res = await withTimeout(
          client.mutation(setAppArchivedRef, { slug, archived }),
          isLocalConvexOrigin() ? 1200 : 5000,
        );
        return { ok: res.ok, slug: res.slug, archived: res.archived };
      } catch {
        // Fall through
      }
    }

    const ws = await readLocalWorkspace(storage);
    const target = ws.apps.find((a) => a.slug === slug);
    if (!target) throw new Error(`App not found: ${slug}`);
    const now = nextStamp(ws);
    target.archived = archived;
    target.updatedAt = now;
    ws.auditEvents.unshift({
      eventKey: `EVT-${now.toString().slice(-5)}`,
      appSlug: slug,
      actor: 'Founder',
      action: archived ? 'app.archived' : 'app.restored',
      detail: `${archived ? 'Archived' : 'Restored'} ${target.name}.`,
      createdAt: now,
    });
    await writeLocalWorkspace(storage, ws);
    return { ok: true, slug, archived };
  },

  decideFactoryPatch: async ([patchKey, decision, liveStatus], _store, storage) => {
    if (liveStatus === 'open' || liveStatus === 'ready') {
      try {
        const res = await withTimeout(
          client.mutation(decidePatchRef, { patchKey, decision }),
          isLocalConvexOrigin() ? 1200 : 5000,
        );
        return { ok: res.ok, patchKey: res.patchKey, status: res.status, appVersion: res.appVersion };
      } catch {
        // Fall through
      }
    }

    const ws = await readLocalWorkspace(storage);
    const patch = ws.patches.find((p) => p.patchKey === patchKey);
    if (!patch) throw new Error(`Patch not found: ${patchKey}`);
    const now = nextStamp(ws);
    patch.status = decision;
    patch.updatedAt = now;

    const app = ws.apps.find((a) => a.slug === patch.appSlug);
    let appVersion = patch.versionFrom;
    if (app) {
      appVersion = decision === 'shipped' ? patch.versionTo : patch.versionFrom;
      app.version = appVersion;
      const remaining = ws.patches.filter((p) => p.appSlug === app.slug && p.status === 'pending').length;
      app.stage = decision === 'pending' ? 'healing' : remaining > 0 ? 'healing' : 'production';
      if (decision === 'shipped') app.lastDeployAt = 'just now';
      app.updatedAt = now;
    }

    ws.auditEvents.unshift({
      eventKey: `EVT-${now.toString().slice(-5)}`,
      appSlug: patch.appSlug,
      actor: 'Founder',
      action: `patch.${decision}`,
      detail: `${patch.patchKey} (${patch.title}) -> ${decision} (${appVersion}).`,
      createdAt: now,
    });
    await writeLocalWorkspace(storage, ws);
    return { ok: true, patchKey, status: decision, appVersion };
  },

  runFactoryScan: async ([appSlug, liveStatus], _store, storage) => {
    if (liveStatus === 'open' || liveStatus === 'ready') {
      try {
        const res = await withTimeout(
          client.mutation(triggerScanRef, { appSlug }),
          isLocalConvexOrigin() ? 1200 : 5000,
        );
        return { patchKey: res.patchKey, title: res.title };
      } catch {
        // Fall through
      }
    }

    const ws = await readLocalWorkspace(storage);
    const app = ws.apps.find((a) => a.slug === appSlug);
    if (!app) throw new Error(`App not found: ${appSlug}`);
    const now = nextStamp(ws);
    const patchKey = `FAC-${419 + ws.patches.length}`;
    const nextVersion = bumpPatch(app.version);

    const byType: Record<string, {
      kind: string;
      title: string;
      summary: string;
      traceId: string;
      traceExcerpt: string;
      filePath: string;
      oldText: string;
      newText: string;
    }> = {
      website: {
        kind: 'ux_improvement',
        title: 'Eliminate CLS shift on hydration by locking clamp() hero reservation',
        summary: 'Autonomous RUM audit observed 0.08 CLS on 390px Safari before font swap. Added size-adjusted fallback metrics and zero-JS clamp() height lock.',
        traceId: `CLS-${now.toString().slice(-4)}`,
        traceExcerpt: 'RUM_CLS=0.084 on 390x844 viewport during font swap for Inter-Bold.ttf',
        filePath: 'apps/apps/app.forma',
        oldText: '  type.hero = 700 44/48 Inter',
        newText: '  type.hero = 700 clamp(2.25rem, 4.8vw, 3.5rem)/1.06 Inter',
      },
      native_app: {
        kind: 'bug_fix',
        title: 'Prevent cold-start keyboard occlusion on Android M3E modal sheet',
        summary: 'Android 16 IME inset telemetry caught submit bar clipping on compact displays. Applied bottom inset padding and scroll-to-focused field.',
        traceId: `AND-IME-${now.toString().slice(-4)}`,
        traceExcerpt: 'IME_OCCLUSION button#submit covered by soft keyboard (insetBottom=312dp)',
        filePath: 'apps/apps/app.contract',
        oldText: '  column padding=16 gap=12',
        newText: '  column padding="16px 16px max(16px, env(keyboard-inset-height)) 16px" gap=12',
      },
      ai_agent: {
        kind: 'security_cve',
        title: 'Enforce strict tool argument bounds on MCP write mutations',
        summary: 'Autonomous fuzzing identified oversized payload strings on MCP write tools. Added deterministic length cap and structured error code.',
        traceId: `CVE-2026-${now.toString().slice(-5)}`,
        traceExcerpt: 'FUZZ_BOUNDARY mcp/call payload exceeded 64KB without early rejection',
        filePath: 'packages/backend/convex/mcp.ts',
        oldText: "  if (!input.prompt) throw new Error('EMPTY');",
        newText: "  if (!input.prompt || input.prompt.length > 4096) throw new Error('PROMPT_BOUNDS');",
      },
      gpu_game: {
        kind: 'bug_fix',
        title: 'Clamp fixed-timestep accumulator to stop physics spiral on tab resume',
        summary: 'Frame-time telemetry logged a 420ms dt spike on iOS background resume. Clamped step accumulator to 0.05s to keep Rapier deterministic.',
        traceId: `GPU-DT-${now.toString().slice(-4)}`,
        traceExcerpt: 'FRAME_SPIKE dt=0.421s caused 25 substeps in single tick',
        filePath: 'apps/apps/logic/src/lib.rs',
        oldText: '  self.accum += dt;',
        newText: '  self.accum += dt.min(0.05);',
      },
    };
    const tpl = byType[app.productType] ?? byType.website;
    ws.patches.unshift({
      patchKey,
      appSlug: app.slug,
      appName: app.name,
      kind: tpl.kind,
      severity: tpl.kind === 'security_cve' ? 'critical' : 'high',
      status: 'pending',
      title: tpl.title,
      summary: tpl.summary,
      traceId: tpl.traceId,
      traceExcerpt: tpl.traceExcerpt,
      branch: `factory/${patchKey.toLowerCase()}-${app.slug}`,
      filePath: tpl.filePath,
      diffLines: [
        { op: 'ctx', oldLine: 41, newLine: 41, text: '// Verified by Disposabl Factory Autonomous Scan' },
        { op: 'del', oldLine: 42, newLine: 42, text: tpl.oldText },
        { op: 'add', oldLine: 42, newLine: 42, text: tpl.newText },
        { op: 'ctx', oldLine: 43, newLine: 43, text: '// Regression invariant locked in app.test.contract' },
      ],
      checks: [
        { name: 'tsc --noEmit', durationMs: 790, passed: true },
        { name: 'forma check .', durationMs: 280, passed: true },
        { name: 'verify web 1440+390', durationMs: 1840, passed: true },
      ],
      versionFrom: app.version,
      versionTo: nextVersion,
      updatedAt: now,
    });
    app.plan = 'factory';
    app.stage = 'healing';
    app.updatedAt = now;
    ws.auditEvents.unshift({
      eventKey: `EVT-${now.toString().slice(-5)}`,
      appSlug: app.slug,
      actor: 'Factory Agent',
      action: 'scan.completed',
      detail: `Factory scan opened ${patchKey}: ${tpl.title}.`,
      createdAt: now,
    });
    await writeLocalWorkspace(storage, ws);
    return { patchKey, title: tpl.title };
  },

  saveStudioSettings: async ([defaultPlan, autoMergeCves, darkStyle, liveStatus], _store, storage) => {
    if (liveStatus === 'open' || liveStatus === 'ready') {
      try {
        const res = await withTimeout(
          client.mutation(updateSettingsRef, { defaultPlan, autoMergeCves, darkStyle }),
          isLocalConvexOrigin() ? 1200 : 5000,
        );
        return {
          defaultPlan: res.defaultPlan,
          autoMergeCves: res.autoMergeCves,
          darkStyle: res.darkStyle,
        };
      } catch {
        // Fall through
      }
    }
    const ws = await readLocalWorkspace(storage);
    ws.settings = { defaultPlan, autoMergeCves, darkStyle };
    await writeLocalWorkspace(storage, ws);
    return { defaultPlan, autoMergeCves, darkStyle };
  },

  armSyncFault: () => {
    injectNextSyncFault = true;
    return { ok: true };
  },

  loadMcpConsent: async ([id]) => {
    const response = await webRequest(`/api/mcp/consent?request=${encodeURIComponent(id)}`);
    if (!response.ok) throw new Error('Could not load consent');
    return response.json();
  },
  decideMcpConsent: ([id, decision, userCode]) => {
    if (exactHost() !== 'web' || typeof submitMcpConsent !== 'function')
      throw new Error('Requires the top-level web app');
    submitMcpConsent(id, decision, userCode);
    return { ok: true };
  },
  listCredentials: async () => {
    const response = await webRequest(credentials);
    if (!response.ok) throw new Error('Could not load credentials');
    return response.json();
  },
  createKey: ([name, write]) => changeCredentials({ operation: 'create', name, write }),
  revokeConnection: ([id]) => changeCredentials({ operation: 'revoke', id }),
};

export const answer: Answer = (source, args, store, storage, native) =>
  sources[source](args, store, storage, native);
