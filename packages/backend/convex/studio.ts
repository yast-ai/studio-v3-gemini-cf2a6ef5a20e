import { v } from "convex/values";
import { mutation, query, type MutationCtx, type QueryCtx } from "./_generated/server";
import { internalMutation, internalQuery } from "@disposabl-kit/server";
import { checkItemValidator, diffLineValidator } from "./schema";
import {
  ALL_PLATFORMS,
  bumpPatchVersion,
  INITIAL_APPS,
  INITIAL_AUDIT_EVENTS,
  INITIAL_PATCHES,
  slugify,
  type PatchKind,
  type ProductType,
} from "./studioData";

const appDocValidator = v.object({
  slug: v.string(),
  name: v.string(),
  prompt: v.string(),
  productType: v.union(
    v.literal("website"),
    v.literal("native_app"),
    v.literal("ai_agent"),
    v.literal("gpu_game"),
  ),
  plan: v.union(v.literal("lite"), v.literal("factory")),
  stage: v.union(
    v.literal("drafting"),
    v.literal("staging"),
    v.literal("production"),
    v.literal("healing"),
  ),
  version: v.string(),
  platforms: v.array(v.string()),
  openPatches: v.number(),
  uptime: v.string(),
  lastDeployAt: v.string(),
  archived: v.boolean(),
  updatedAt: v.number(),
});

const patchDocValidator = v.object({
  patchKey: v.string(),
  appSlug: v.string(),
  appName: v.string(),
  kind: v.union(
    v.literal("bug_fix"),
    v.literal("security_cve"),
    v.literal("ux_improvement"),
  ),
  severity: v.union(
    v.literal("critical"),
    v.literal("high"),
    v.literal("medium"),
  ),
  status: v.union(
    v.literal("pending"),
    v.literal("shipped"),
    v.literal("rolled_back"),
    v.literal("rejected"),
  ),
  title: v.string(),
  summary: v.string(),
  traceId: v.string(),
  traceExcerpt: v.string(),
  branch: v.string(),
  filePath: v.string(),
  diffLines: v.array(diffLineValidator),
  checks: v.array(checkItemValidator),
  versionFrom: v.string(),
  versionTo: v.string(),
  updatedAt: v.number(),
});

const auditEventValidator = v.object({
  eventKey: v.string(),
  appSlug: v.string(),
  actor: v.string(),
  action: v.string(),
  detail: v.string(),
  createdAt: v.number(),
});

const settingsValidator = v.object({
  defaultPlan: v.union(v.literal("lite"), v.literal("factory")),
  autoMergeCves: v.boolean(),
  darkStyle: v.union(v.literal("obsidian"), v.literal("graphite")),
});

const workspaceValidator = v.object({
  apps: v.array(appDocValidator),
  patches: v.array(patchDocValidator),
  auditEvents: v.array(auditEventValidator),
  settings: settingsValidator,
  monthlyTotal: v.number(),
  openPatchCount: v.number(),
});

async function ensureSeeded(ctx: MutationCtx): Promise<void> {
  const existing = await ctx.db.query("studioApps").first();
  if (existing) return;
  for (const app of INITIAL_APPS) {
    await ctx.db.insert("studioApps", app);
  }
  for (const patch of INITIAL_PATCHES) {
    await ctx.db.insert("factoryPatches", patch);
  }
  for (const evt of INITIAL_AUDIT_EVENTS) {
    await ctx.db.insert("auditEvents", evt);
  }
  await ctx.db.insert("studioSettings", {
    key: "default",
    defaultPlan: "factory",
    autoMergeCves: false,
    darkStyle: "obsidian",
    updatedAt: Date.now(),
  });
}

async function readWorkspaceData(ctx: QueryCtx) {
  const dbApps = await ctx.db.query("studioApps").collect();
  const dbPatches = await ctx.db.query("factoryPatches").collect();
  const dbEvents = await ctx.db
    .query("auditEvents")
    .withIndex("by_createdAt")
    .order("desc")
    .take(30);
  const dbSettings = await ctx.db
    .query("studioSettings")
    .withIndex("by_key", (q) => q.eq("key", "default"))
    .first();

  const rawApps = dbApps.length > 0 ? dbApps : INITIAL_APPS;
  const rawPatches = dbApps.length > 0 ? dbPatches : INITIAL_PATCHES;
  const rawEvents = dbApps.length > 0 ? dbEvents : INITIAL_AUDIT_EVENTS;

  const pendingByApp = new Map<string, number>();
  for (const p of rawPatches) {
    if (p.status === "pending") {
      pendingByApp.set(p.appSlug, (pendingByApp.get(p.appSlug) ?? 0) + 1);
    }
  }

  const apps = rawApps
    .slice()
    .sort((a, b) => b.updatedAt - a.updatedAt)
    .map((a) => ({
      slug: a.slug,
      name: a.name,
      prompt: a.prompt,
      productType: a.productType,
      plan: a.plan,
      stage: a.stage,
      version: a.version,
      platforms: a.platforms,
      openPatches: pendingByApp.get(a.slug) ?? 0,
      uptime: a.uptime,
      lastDeployAt: a.lastDeployAt,
      archived: a.archived,
      updatedAt: a.updatedAt,
    }));

  const patches = rawPatches
    .slice()
    .sort((a, b) => b.updatedAt - a.updatedAt)
    .map((p) => ({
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
      diffLines: p.diffLines,
      checks: p.checks,
      versionFrom: p.versionFrom,
      versionTo: p.versionTo,
      updatedAt: p.updatedAt,
    }));

  const auditEvents = rawEvents.map((e) => ({
    eventKey: e.eventKey,
    appSlug: e.appSlug,
    actor: e.actor,
    action: e.action,
    detail: e.detail,
    createdAt: e.createdAt,
  }));

  const activeApps = apps.filter((a) => !a.archived);
  const monthlyTotal = activeApps.reduce(
    (sum, a) => sum + (a.plan === "factory" ? 99 : 5),
    0,
  );
  const openPatchCount = patches.filter((p) => p.status === "pending").length;

  return {
    apps,
    patches,
    auditEvents,
    settings: {
      defaultPlan: dbSettings?.defaultPlan ?? ("factory" as const),
      autoMergeCves: dbSettings?.autoMergeCves ?? false,
      darkStyle: dbSettings?.darkStyle ?? ("obsidian" as const),
    },
    monthlyTotal,
    openPatchCount,
  };
}

export const getWorkspace = query({
  args: {},
  returns: workspaceValidator,
  handler: async (ctx) => {
    return readWorkspaceData(ctx);
  },
});

export const createApp = mutation({
  args: {
    name: v.string(),
    prompt: v.string(),
    productType: v.union(
      v.literal("website"),
      v.literal("native_app"),
      v.literal("ai_agent"),
      v.literal("gpu_game"),
    ),
    plan: v.union(v.literal("lite"), v.literal("factory")),
    platforms: v.array(v.string()),
  },
  returns: v.object({ slug: v.string(), version: v.string() }),
  handler: async (ctx, args) => {
    await ensureSeeded(ctx);
    const trimmedName = args.name.trim();
    const trimmedPrompt = args.prompt.trim();
    if (!trimmedName) throw new Error("App name is required");
    if (!trimmedPrompt) throw new Error("Product prompt is required");

    const validPlatforms = Array.from(
      new Set([
        "web",
        ...args.platforms.filter((p) =>
          (ALL_PLATFORMS as readonly string[]).includes(p),
        ),
      ]),
    );

    const baseSlug = slugify(trimmedName);
    let slug = baseSlug;
    let suffix = 2;
    while (
      await ctx.db
        .query("studioApps")
        .withIndex("by_slug", (q) => q.eq("slug", slug))
        .first()
    ) {
      slug = `${baseSlug}-${suffix++}`;
    }

    const now = Date.now();
    await ctx.db.insert("studioApps", {
      slug,
      name: trimmedName,
      prompt: trimmedPrompt,
      productType: args.productType,
      plan: args.plan,
      stage: "staging",
      version: "v0.1.0",
      platforms: validPlatforms,
      uptime: "100.0%",
      lastDeployAt: "just now",
      archived: false,
      createdAt: now,
      updatedAt: now,
    });

    await ctx.db.insert("auditEvents", {
      eventKey: `EVT-${now.toString().slice(-5)}`,
      appSlug: slug,
      actor: "Founder",
      action: "app.launched",
      detail: `Launched ${trimmedName} on ${args.plan === "factory" ? "Factory ($99/mo)" : "Lite ($5/mo)"} targeting ${validPlatforms.length} surfaces.`,
      createdAt: now,
    });

    return { slug, version: "v0.1.0" };
  },
});

export const updateApp = mutation({
  args: {
    slug: v.string(),
    name: v.optional(v.string()),
    prompt: v.optional(v.string()),
    plan: v.optional(v.union(v.literal("lite"), v.literal("factory"))),
    stage: v.optional(
      v.union(
        v.literal("drafting"),
        v.literal("staging"),
        v.literal("production"),
        v.literal("healing"),
      ),
    ),
    platforms: v.optional(v.array(v.string())),
  },
  returns: v.object({ ok: v.boolean(), slug: v.string() }),
  handler: async (ctx, args) => {
    await ensureSeeded(ctx);
    const app = await ctx.db
      .query("studioApps")
      .withIndex("by_slug", (q) => q.eq("slug", args.slug))
      .first();
    if (!app) throw new Error(`App not found: ${args.slug}`);

    const now = Date.now();
    const patchFields: Partial<typeof app> = { updatedAt: now };
    const changes: string[] = [];

    if (args.name !== undefined && args.name.trim() !== "") {
      patchFields.name = args.name.trim();
      changes.push(`renamed to ${patchFields.name}`);
    }
    if (args.prompt !== undefined && args.prompt.trim() !== "") {
      patchFields.prompt = args.prompt.trim();
      changes.push("updated specification prompt");
    }
    if (args.plan !== undefined && args.plan !== app.plan) {
      patchFields.plan = args.plan;
      changes.push(
        args.plan === "factory"
          ? "upgraded to Factory ($99/mo)"
          : "switched to Lite ($5/mo)",
      );
    }
    if (args.stage !== undefined && args.stage !== app.stage) {
      patchFields.stage = args.stage;
      patchFields.lastDeployAt = "just now";
      changes.push(`moved stage to ${args.stage}`);
    }
    if (args.platforms !== undefined && args.platforms.length > 0) {
      patchFields.platforms = Array.from(new Set(["web", ...args.platforms]));
      changes.push(`targets updated (${patchFields.platforms.length}/12)`);
    }

    await ctx.db.patch(app._id, patchFields);
    if (changes.length > 0) {
      await ctx.db.insert("auditEvents", {
        eventKey: `EVT-${now.toString().slice(-5)}`,
        appSlug: app.slug,
        actor: "Founder",
        action: "app.updated",
        detail: `${app.name}: ${changes.join(", ")}.`,
        createdAt: now,
      });
    }
    return { ok: true, slug: app.slug };
  },
});

export const setAppArchived = mutation({
  args: {
    slug: v.string(),
    archived: v.boolean(),
  },
  returns: v.object({ ok: v.boolean(), slug: v.string(), archived: v.boolean() }),
  handler: async (ctx, args) => {
    await ensureSeeded(ctx);
    const app = await ctx.db
      .query("studioApps")
      .withIndex("by_slug", (q) => q.eq("slug", args.slug))
      .first();
    if (!app) throw new Error(`App not found: ${args.slug}`);
    const now = Date.now();
    await ctx.db.patch(app._id, { archived: args.archived, updatedAt: now });
    await ctx.db.insert("auditEvents", {
      eventKey: `EVT-${now.toString().slice(-5)}`,
      appSlug: app.slug,
      actor: "Founder",
      action: args.archived ? "app.archived" : "app.restored",
      detail: `${args.archived ? "Archived" : "Restored"} ${app.name}.`,
      createdAt: now,
    });
    return { ok: true, slug: app.slug, archived: args.archived };
  },
});

export const decidePatch = mutation({
  args: {
    patchKey: v.string(),
    decision: v.union(
      v.literal("shipped"),
      v.literal("rolled_back"),
      v.literal("rejected"),
      v.literal("pending"),
    ),
  },
  returns: v.object({
    ok: v.boolean(),
    patchKey: v.string(),
    status: v.string(),
    appVersion: v.string(),
  }),
  handler: async (ctx, args) => {
    await ensureSeeded(ctx);
    const patch = await ctx.db
      .query("factoryPatches")
      .withIndex("by_patchKey", (q) => q.eq("patchKey", args.patchKey))
      .first();
    if (!patch) throw new Error(`Patch not found: ${args.patchKey}`);

    const app = await ctx.db
      .query("studioApps")
      .withIndex("by_slug", (q) => q.eq("slug", patch.appSlug))
      .first();

    const now = Date.now();
    await ctx.db.patch(patch._id, { status: args.decision, updatedAt: now });

    let appVersion = patch.versionFrom;
    if (app) {
      appVersion =
        args.decision === "shipped" ? patch.versionTo : patch.versionFrom;
      const otherPending = (
        await ctx.db
          .query("factoryPatches")
          .withIndex("by_appSlug", (q) => q.eq("appSlug", app.slug))
          .collect()
      ).filter((p) => p.patchKey !== patch.patchKey && p.status === "pending");

      const nextStage =
        args.decision === "pending"
          ? "healing"
          : otherPending.length > 0
            ? "healing"
            : "production";

      await ctx.db.patch(app._id, {
        version: appVersion,
        stage: nextStage,
        lastDeployAt: args.decision === "shipped" ? "just now" : app.lastDeployAt,
        updatedAt: now,
      });
    }

    await ctx.db.insert("auditEvents", {
      eventKey: `EVT-${now.toString().slice(-5)}`,
      appSlug: patch.appSlug,
      actor: "Founder",
      action: `patch.${args.decision}`,
      detail: `${patch.patchKey} (${patch.title}) -> ${args.decision} (${appVersion}).`,
      createdAt: now,
    });

    return { ok: true, patchKey: patch.patchKey, status: args.decision, appVersion };
  },
});

export const triggerFactoryScan = mutation({
  args: { appSlug: v.string() },
  returns: v.object({ patchKey: v.string(), title: v.string() }),
  handler: async (ctx, args) => {
    await ensureSeeded(ctx);
    const app = await ctx.db
      .query("studioApps")
      .withIndex("by_slug", (q) => q.eq("slug", args.appSlug))
      .first();
    if (!app) throw new Error(`App not found: ${args.appSlug}`);

    const now = Date.now();
    const existingCount = (await ctx.db.query("factoryPatches").collect()).length;
    const patchKey = `FAC-${419 + existingCount}`;
    const nextVersion = bumpPatchVersion(app.version);

    const templates: Record<
      ProductType,
      {
        kind: PatchKind;
        title: string;
        summary: string;
        traceId: string;
        traceExcerpt: string;
        filePath: string;
        oldText: string;
        newText: string;
      }
    > = {
      website: {
        kind: "ux_improvement",
        title: "Eliminate CLS shift on hydration by locking clamp() hero reservation",
        summary:
          "Autonomous RUM audit observed 0.08 CLS on 390px Safari before font swap. Added size-adjusted fallback metrics and zero-JS clamp() height lock.",
        traceId: `CLS-${now.toString().slice(-4)}`,
        traceExcerpt: "RUM_CLS=0.084 on 390x844 viewport during font swap for Inter-Bold.ttf",
        filePath: "apps/apps/app.forma",
        oldText: "  type.hero = 700 44/48 Inter",
        newText: "  type.hero = 700 clamp(2.25rem, 4.8vw, 3.5rem)/1.06 Inter",
      },
      native_app: {
        kind: "bug_fix",
        title: "Prevent cold-start keyboard occlusion on Android M3E modal sheet",
        summary:
          "Android 16 IME inset telemetry caught submit bar clipping on compact displays. Applied bottom inset padding and scroll-to-focused field.",
        traceId: `AND-IME-${now.toString().slice(-4)}`,
        traceExcerpt: "IME_OCCLUSION button#submit covered by soft keyboard (insetBottom=312dp)",
        filePath: "apps/apps/app.contract",
        oldText: "  column padding=16 gap=12",
        newText: "  column padding=\"16px 16px max(16px, env(keyboard-inset-height)) 16px\" gap=12",
      },
      ai_agent: {
        kind: "security_cve",
        title: "Enforce strict tool argument bounds on MCP write mutations",
        summary:
          "Autonomous fuzzing identified oversized payload strings on MCP write tools. Added deterministic length cap and structured error code.",
        traceId: `CVE-2026-${now.toString().slice(-5)}`,
        traceExcerpt: "FUZZ_BOUNDARY mcp/call payload exceeded 64KB without early rejection",
        filePath: "packages/backend/convex/mcp.ts",
        oldText: "  if (!input.prompt) throw new Error('EMPTY');",
        newText: "  if (!input.prompt || input.prompt.length > 4096) throw new Error('PROMPT_BOUNDS');",
      },
      gpu_game: {
        kind: "bug_fix",
        title: "Clamp fixed-timestep accumulator to stop physics spiral on tab resume",
        summary:
          "Frame-time telemetry logged a 420ms dt spike on iOS background resume. Clamped step accumulator to 0.05s to keep Rapier deterministic.",
        traceId: `GPU-DT-${now.toString().slice(-4)}`,
        traceExcerpt: "FRAME_SPIKE dt=0.421s caused 25 substeps in single tick",
        filePath: "apps/apps/logic/src/lib.rs",
        oldText: "  self.accum += dt;",
        newText: "  self.accum += dt.min(0.05);",
      },
    };

    const t = templates[app.productType];
    await ctx.db.insert("factoryPatches", {
      patchKey,
      appSlug: app.slug,
      appName: app.name,
      kind: t.kind,
      severity: t.kind === "security_cve" ? "critical" : "high",
      status: "pending",
      title: t.title,
      summary: t.summary,
      traceId: t.traceId,
      traceExcerpt: t.traceExcerpt,
      branch: `factory/${patchKey.toLowerCase()}-${app.slug}`,
      filePath: t.filePath,
      diffLines: [
        { op: "ctx", oldLine: 41, newLine: 41, text: "// Verified by Disposabl Factory Autonomous Scan" },
        { op: "del", oldLine: 42, newLine: 42, text: t.oldText },
        { op: "add", oldLine: 42, newLine: 42, text: t.newText },
        { op: "ctx", oldLine: 43, newLine: 43, text: "// Regression invariant locked in app.test.contract" },
      ],
      checks: [
        { name: "tsc --noEmit", durationMs: 790, passed: true },
        { name: "forma check .", durationMs: 280, passed: true },
        { name: "verify web 1440+390", durationMs: 1840, passed: true },
      ],
      versionFrom: app.version,
      versionTo: nextVersion,
      createdAt: now,
      updatedAt: now,
    });

    await ctx.db.patch(app._id, {
      plan: "factory",
      stage: "healing",
      updatedAt: now,
    });

    await ctx.db.insert("auditEvents", {
      eventKey: `EVT-${now.toString().slice(-5)}`,
      appSlug: app.slug,
      actor: "Factory Agent",
      action: "scan.completed",
      detail: `Factory scan opened ${patchKey}: ${t.title}.`,
      createdAt: now,
    });

    return { patchKey, title: t.title };
  },
});

export const updateSettings = mutation({
  args: {
    defaultPlan: v.union(v.literal("lite"), v.literal("factory")),
    autoMergeCves: v.boolean(),
    darkStyle: v.union(v.literal("obsidian"), v.literal("graphite")),
  },
  returns: settingsValidator,
  handler: async (ctx, args) => {
    await ensureSeeded(ctx);
    const existing = await ctx.db
      .query("studioSettings")
      .withIndex("by_key", (q) => q.eq("key", "default"))
      .first();
    const now = Date.now();
    if (existing) {
      await ctx.db.patch(existing._id, { ...args, updatedAt: now });
    } else {
      await ctx.db.insert("studioSettings", { key: "default", ...args, updatedAt: now });
    }
    return args;
  },
});

// Platform-exposed operations for REST / CLI / TypeScript SDK / MCP / Claude / Codex
export const listFleet = internalQuery({
  platforms: true,
  readOnly: true,
  description: "List all active apps in Disposabl App Studio with plan, surfaces, and open Factory patches.",
  args: {
    plan: v.optional(v.union(v.literal("lite"), v.literal("factory"))),
  },
  returns: v.array(appDocValidator),
  handler: async (ctx, args) => {
    const ws = await readWorkspaceData(ctx);
    return ws.apps.filter((a) => !a.archived && (!args.plan || a.plan === args.plan));
  },
});

export const getPatchQueue = internalQuery({
  platforms: true,
  readOnly: true,
  description: "List autonomous Factory bug, CVE, and UX patches awaiting review or already shipped.",
  args: {
    status: v.optional(
      v.union(
        v.literal("pending"),
        v.literal("shipped"),
        v.literal("rolled_back"),
        v.literal("rejected"),
      ),
    ),
  },
  returns: v.array(patchDocValidator),
  handler: async (ctx, args) => {
    const ws = await readWorkspaceData(ctx);
    return ws.patches.filter((p) => !args.status || p.status === args.status);
  },
});

export const createAppFromPrompt = internalMutation({
  platforms: true,
  description: "Create a new multi-surface Disposabl app from a product prompt, target surfaces, and Lite or Factory plan.",
  args: {
    name: v.string(),
    prompt: v.string(),
    productType: v.union(
      v.literal("website"),
      v.literal("native_app"),
      v.literal("ai_agent"),
      v.literal("gpu_game"),
    ),
    plan: v.union(v.literal("lite"), v.literal("factory")),
    platforms: v.array(v.string()),
  },
  returns: v.object({ slug: v.string(), version: v.string() }),
  handler: async (ctx, args) => {
    await ensureSeeded(ctx);
    const trimmedName = args.name.trim();
    const trimmedPrompt = args.prompt.trim();
    if (!trimmedName || !trimmedPrompt) throw new Error("Name and prompt are required");
    const validPlatforms = Array.from(new Set(["web", ...args.platforms]));
    const baseSlug = slugify(trimmedName);
    let slug = baseSlug;
    let suffix = 2;
    while (
      await ctx.db
        .query("studioApps")
        .withIndex("by_slug", (q) => q.eq("slug", slug))
        .first()
    ) {
      slug = `${baseSlug}-${suffix++}`;
    }
    const now = Date.now();
    await ctx.db.insert("studioApps", {
      slug,
      name: trimmedName,
      prompt: trimmedPrompt,
      productType: args.productType,
      plan: args.plan,
      stage: "staging",
      version: "v0.1.0",
      platforms: validPlatforms,
      uptime: "100.0%",
      lastDeployAt: "just now",
      archived: false,
      createdAt: now,
      updatedAt: now,
    });
    return { slug, version: "v0.1.0" };
  },
});

export const shipPatch = internalMutation({
  platforms: true,
  description: "Approve and ship a pending Factory autonomous patch, promoting the target app release version.",
  args: {
    patchKey: v.string(),
  },
  returns: v.object({ ok: v.boolean(), patchKey: v.string(), appVersion: v.string() }),
  handler: async (ctx, args) => {
    await ensureSeeded(ctx);
    const patch = await ctx.db
      .query("factoryPatches")
      .withIndex("by_patchKey", (q) => q.eq("patchKey", args.patchKey))
      .first();
    if (!patch) throw new Error(`Patch not found: ${args.patchKey}`);
    const now = Date.now();
    await ctx.db.patch(patch._id, { status: "shipped", updatedAt: now });
    const app = await ctx.db
      .query("studioApps")
      .withIndex("by_slug", (q) => q.eq("slug", patch.appSlug))
      .first();
    if (app) {
      await ctx.db.patch(app._id, {
        version: patch.versionTo,
        stage: "production",
        lastDeployAt: "just now",
        updatedAt: now,
      });
    }
    return { ok: true, patchKey: patch.patchKey, appVersion: patch.versionTo };
  },
});
