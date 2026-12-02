import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export const diffLineValidator = v.object({
  op: v.union(v.literal("ctx"), v.literal("add"), v.literal("del")),
  oldLine: v.number(),
  newLine: v.number(),
  text: v.string(),
});

export const checkItemValidator = v.object({
  name: v.string(),
  durationMs: v.number(),
  passed: v.boolean(),
});

export default defineSchema({
  users: defineTable({ name: v.optional(v.string()) }),

  studioApps: defineTable({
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
    uptime: v.string(),
    lastDeployAt: v.string(),
    archived: v.boolean(),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_slug", ["slug"])
    .index("by_stage", ["stage"])
    .index("by_archived", ["archived"]),

  factoryPatches: defineTable({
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
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_patchKey", ["patchKey"])
    .index("by_appSlug", ["appSlug"])
    .index("by_status", ["status"]),

  auditEvents: defineTable({
    eventKey: v.string(),
    appSlug: v.string(),
    actor: v.string(),
    action: v.string(),
    detail: v.string(),
    createdAt: v.number(),
  })
    .index("by_appSlug", ["appSlug"])
    .index("by_createdAt", ["createdAt"]),

  studioSettings: defineTable({
    key: v.string(),
    defaultPlan: v.union(v.literal("lite"), v.literal("factory")),
    autoMergeCves: v.boolean(),
    darkStyle: v.union(v.literal("obsidian"), v.literal("graphite")),
    updatedAt: v.number(),
  }).index("by_key", ["key"]),
});
