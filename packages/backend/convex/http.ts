import { createHttp } from "@disposabl-kit/server/http.ts";
import { httpAction } from "./_generated/server";

const LLMS_TXT = `# Disposabl App Studio

> One codebase. Twelve surfaces. An autonomous factory that keeps them healthy.

Disposabl App Studio builds and ships websites, native iOS 27 / iPhone Duo / Android M3E / macOS 27 / Windows / Linux apps, AI agents, REST / CLI / TypeScript SDK / MCP / Claude / Codex surfaces, and native Exact GPU games from a single Exact + Convex codebase.

## Plans & Pricing
- **Lite ($5/mo):** Build and ship across all 12 platforms from one codebase with Convex realtime backend, manual deploys, and full local toolchain.
- **Factory ($99/mo):** Everything in Lite plus an always-on autonomous production agent that triages live runtime faults, patches security CVEs, ships behavior-driven UX improvements, verifies every patch with automated checks, and supports 1-click rollback.

## Public Routes
- \`/\` — Product overview, interactive 12-surface fan-out, live Factory diff proof, CLI/SDK/REST/MCP examples, pricing, and candid limits.
- \`/studio\` — Keyboard-first Studio Workbench (Fleet List, Release Stage Board, Factory Patch Queue, Cmd+K Command Palette, New App Wizard).
- \`/studio/app/:slug\` — Deep-linked app detail, inline prompt editor, platform toggles, patch diffs, and audit trail (returns HTTP 404 for unknown slugs).
- \`/settings\` — Appearance polarity (Light / Dark / System), Obsidian vs Graphite dark surface axis, and Factory defaults.

## Machine Surfaces
- OpenAPI specification: \`/openapi.json\`
- MCP endpoint: \`/mcp\`
- Exposed operations: \`studio.listFleet\`, \`studio.getPatchQueue\`, \`studio.createAppFromPrompt\`, \`studio.shipPatch\`

## Candid Limits
- Factory never auto-merges breaking database schema migrations without human approval.
- iOS and macOS App Store distribution still requires your own Apple Developer account.
- Native GPU games target WebGPU, Metal, and Vulkan (no legacy OpenGL 2 fallback).
`;

const ROBOTS_TXT = `User-agent: *
Allow: /
Sitemap: https://studio-v3-gemini.disposabl.xyz/sitemap.xml
`;

const http = createHttp();

http.route({
  path: "/llms.txt",
  method: "GET",
  handler: httpAction(async () => new Response(LLMS_TXT, {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=300",
    },
  })),
});

http.route({
  path: "/robots.txt",
  method: "GET",
  handler: httpAction(async () => new Response(ROBOTS_TXT, {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=300",
    },
  })),
});

export default http;
