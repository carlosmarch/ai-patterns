// A stateless MCP server over Streamable HTTP (JSON responses, no sessions,
// no auth), so any MCP client can browse and pull patterns:
//
//   claude mcp add --transport http ai-patterns https://<site>/mcp
//
// Only the JSON-RPC methods a tools-only server needs are implemented.
//
// The site is a static export, so this runs in the Cloudflare Worker
// (worker/index.ts), not in Next.js. It must stay free of registry/React
// imports: the catalogue arrives as `McpData` (exported at build time to
// /api/mcp-data.json by src/app/api/mcp-data.json/route.ts) and each
// pattern's full Markdown is loaded on demand.

import { searchPatterns, section, slugify, type SearchTerms } from "./search";

export type McpPattern = {
  category: string;
  /** What the pattern does for the user, one of McpData.jobs[].id. */
  job: string;
  slug: string;
  title: string;
  description: string;
  uxDoc: string;
  /** What search_patterns matches against, from buildSearchTerms. */
  terms: SearchTerms;
  /** Absolute URL of the pattern's Markdown twin. */
  markdownUrl: string;
  /** Site path of the pattern's Markdown twin, e.g. /patterns/buttons/shiny-button.md */
  markdownPath: string;
};

export type McpData = {
  description: string;
  categories: string[];
  /** The cross-category "job" facet, in display order. */
  jobs: { id: string; label: string; description: string }[];
  patterns: McpPattern[];
};

export type McpEnv = {
  data: McpData;
  /** Returns the Markdown at a site path (spec + code + dependencies). */
  loadMarkdown: (path: string) => Promise<string>;
};

const SUPPORTED_VERSIONS = ["2025-11-25", "2025-06-18", "2025-03-26", "2024-11-05"];

const SERVER_INFO = { name: "ai-patterns", title: "AI Patterns", version: "1.2.0" };

const instructions = (data: McpData) => `${data.description}

Start with recommend_pattern when you have a UI need to solve; use search_patterns or list_patterns to browse. Then call get_pattern before implementing anything: the spec's "When not to use" and "Accessibility" sections are the contract. When you have built it, call check_pattern and fix what fails. The bundled code is Tailwind v4 + Radix + Motion; in a project with its own design system, keep the spec's rules and re-express the markup in that system.`;

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, GET, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Accept, Mcp-Session-Id, Mcp-Protocol-Version, Authorization",
  "Access-Control-Expose-Headers": "Mcp-Session-Id",
};

const tools = (data: McpData) => [
  {
    name: "list_patterns",
    title: "List patterns",
    description: `List every UI pattern in the catalogue (slug, title, one-line description), optionally filtered to one category (the kind of UI) or one job (what it does for the user: ${data.jobs.map((j) => `${j.id} — ${j.description}`).join("; ")}).`,
    inputSchema: {
      type: "object",
      properties: {
        category: { type: "string", enum: data.categories, description: "Only list patterns in this category." },
        job: { type: "string", enum: data.jobs.map((j) => j.id), description: "Only list patterns that do this job for the user." },
      },
    },
    annotations: { readOnlyHint: true, openWorldHint: false },
  },
  {
    name: "search_patterns",
    title: "Search patterns",
    description: "Find patterns relevant to a UI need, e.g. 'approve a tool call', 'show the agent is thinking', 'review a code diff'. Describe the need in plain words; common synonyms and small typos are understood. Best match first.",
    inputSchema: {
      type: "object",
      properties: {
        query: { type: "string", description: "What the UI needs to do." },
        limit: { type: "integer", minimum: 1, maximum: 25, description: "Maximum results (default 8)." },
      },
      required: ["query"],
    },
    annotations: { readOnlyHint: true, openWorldHint: false },
  },
  {
    name: "recommend_pattern",
    title: "Recommend a pattern",
    description: "Start here to choose a pattern for a UI need. Returns the closest candidates, each with when to use it, when not to use it and its alternatives, so you can rule out poor fits before picking one. Then call get_pattern for the full spec and code.",
    inputSchema: {
      type: "object",
      properties: {
        need: {
          type: "string",
          description: "What the user needs to know or do, and in what situation, e.g. 'let people approve a deploy before the agent runs it'. One need at a time.",
        },
        limit: { type: "integer", minimum: 1, maximum: 5, description: "Maximum candidates (default 3)." },
      },
      required: ["need"],
    },
    annotations: { readOnlyHint: true, openWorldHint: false },
  },
  {
    name: "get_pattern",
    title: "Get pattern",
    description: "Get one pattern's full UX spec (summary, when to use / not to use, anatomy, behavior, content, accessibility) and, by default, its React/TypeScript implementation and npm dependencies.",
    inputSchema: {
      type: "object",
      properties: {
        slug: { type: "string", description: "Pattern slug, e.g. 'tool-approval'. Its title also works." },
        category: { type: "string", description: "Pattern category, e.g. 'permissions'. Optional when the slug is unique." },
        include_code: { type: "boolean", description: "Include component.tsx (default true)." },
      },
      required: ["slug"],
    },
    annotations: { readOnlyHint: true, openWorldHint: false },
  },
  {
    name: "check_pattern",
    title: "Check a pattern",
    description: "Call this after building or when reviewing a pattern. Returns a short list of pass or fail rules from its spec to go through against the code. It returns the rules only; it doesn't see or judge the code.",
    inputSchema: {
      type: "object",
      properties: {
        slug: { type: "string", description: "Pattern slug, e.g. 'tool-approval'. Its title also works." },
        category: { type: "string", description: "Pattern category, e.g. 'permissions'. Optional when the slug is unique." },
      },
      required: ["slug"],
    },
    annotations: { readOnlyHint: true, openWorldHint: false },
  },
];

type JsonRpcRequest = { jsonrpc: "2.0"; id?: string | number | null; method: string; params?: Record<string, unknown> };

const line = (e: McpPattern) => `- ${e.category}/${e.slug} — ${e.title}: ${e.description}`;
const text = (t: string, isError = false) => ({ content: [{ type: "text", text: t }], ...(isError ? { isError } : {}) });

function groupByCategory(data: McpData) {
  return data.categories.map((category) => ({
    category,
    patterns: data.patterns.filter((p) => p.category === category),
  }));
}

/** Edit distance between two strings (Levenshtein). */
function editDistance(a: string, b: string) {
  let row = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) {
      next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    row = next;
  }
  return row[b.length];
}

const MAX_SUGGESTIONS = 3;

/** The patterns whose slug is a likely typo away from `slug`, closest first. */
function suggestPatterns(data: McpData, slug: string) {
  const wanted = slugify(slug);
  // The length cap keeps junk input from costing Worker CPU.
  if (!wanted || wanted.length > 64) return [];
  const maxDistance = Math.max(1, Math.floor(wanted.length / 4));
  return data.patterns
    .map((entry) => ({ entry, distance: editDistance(wanted, entry.slug) }))
    .filter((r) => r.distance <= maxDistance)
    .sort((a, b) => a.distance - b.distance)
    .slice(0, MAX_SUGGESTIONS)
    .map((r) => r.entry);
}

const ref = (e: McpPattern) => `"${e.slug}" (category "${e.category}")`;

/**
 * Finds a pattern by slug, title ("Tool Approval") or "category/slug" path. A
 * wrong category is forgiven, with a note, when the slug is unique.
 */
function resolvePattern(data: McpData, givenCategory: string, given: string): { entry: McpPattern; note?: string } | { error: string } {
  const path = given.trim().replace(/^\/+|\/+$/g, "").split("/");
  const slug = path.pop() ?? "";
  const category = givenCategory || (path.pop() ?? "");
  const name = slugify(slug);
  const bySlug = data.patterns.filter((p) => p.slug === name);
  const matches = bySlug.length > 0 ? bySlug : data.patterns.filter((p) => name && slugify(p.title) === name);
  const exact = matches.find((p) => p.category === category);
  if (exact) return { entry: exact };
  if (matches.length === 1) {
    const [entry] = matches;
    return category ? { entry, note: `Note: "${entry.slug}" is in "${entry.category}", not "${category}".` } : { entry };
  }
  if (matches.length > 1) {
    return { error: `"${slug}" exists in several categories. Call get_pattern again with one of: ${matches.map((p) => p.category).join(", ")}.` };
  }
  const suggestions = suggestPatterns(data, slug);
  const hint = suggestions.length > 0 ? ` Did you mean ${suggestions.map(ref).join(" or ")}?` : "";
  return { error: `No pattern "${[category, slug].filter(Boolean).join("/")}".${hint} Use search_patterns or list_patterns to browse.` };
}

/** One recommend_pattern candidate: the parts of the spec that decide whether it fits. */
function candidate(data: McpData, p: McpPattern) {
  // Specs name their alternatives by title; add the slug get_pattern takes.
  const alternatives = section(p.uxDoc, "Related patterns").replace(/\*\*(.+?)\*\*/g, (bold, title) => {
    const match = data.patterns.find((other) => other.title === title);
    return match ? `${bold} (\`${match.slug}\`)` : bold;
  });
  return [
    `## ${p.title} (\`${p.slug}\`)`,
    p.description,
    `### When to use\n${section(p.uxDoc, "When to use").trim()}`,
    `### When not to use\n${section(p.uxDoc, "When not to use").trim()}`,
    `### Alternatives\n${alternatives.trim()}`,
  ].join("\n\n");
}

/** What to check a finished pattern against: its Checklist or, where the spec has none yet, the rules it would come from. */
function checklist(p: McpPattern) {
  const rules = section(p.uxDoc, "Checklist").trim();
  if (rules) return rules;
  return ["Behavior", "Content guidelines", "Accessibility"]
    .map((name) => ({ name, body: section(p.uxDoc, name).trim() }))
    .filter((s) => s.body)
    .map((s) => `## ${s.name}\n${s.body}`)
    .join("\n\n");
}

/** A whole number from 1 to `max`, or `fallback` if the client sent something else. */
const clampLimit = (value: unknown, fallback: number, max: number) =>
  typeof value === "number" && Number.isFinite(value) ? Math.min(Math.max(1, Math.floor(value)), max) : fallback;

async function callTool(env: McpEnv, name: string, args: Record<string, unknown>) {
  const { data } = env;
  switch (name) {
    case "list_patterns": {
      const category = typeof args.category === "string" ? args.category : undefined;
      const job = typeof args.job === "string" ? args.job : undefined;
      if (job && !data.jobs.some((j) => j.id === job)) {
        return text(`Unknown job "${job}". Jobs: ${data.jobs.map((j) => j.id).join(", ")}`, true);
      }
      const groups = groupByCategory(data)
        .filter((g) => !category || g.category === category)
        .map((g) => ({ ...g, patterns: g.patterns.filter((p) => !job || p.job === job) }))
        .filter((g) => g.patterns.length > 0);
      if (groups.length === 0) {
        if (category && !data.categories.includes(category)) {
          return text(`Unknown category "${category}". Categories: ${data.categories.join(", ")}`, true);
        }
        return text(`No patterns in category "${category}" do the job "${job}".`);
      }
      return text(groups.map((g) => `## ${g.category}\n${g.patterns.map(line).join("\n")}`).join("\n\n"));
    }
    case "search_patterns": {
      const query = typeof args.query === "string" ? args.query.trim() : "";
      if (!query) return text("Describe what the UI needs to do in `query`, e.g. \"approve a tool call\".", true);
      const results = searchPatterns(data.patterns, query, clampLimit(args.limit, 8, 25));
      if (results.length === 0) return text(`No patterns match "${query}". Try list_patterns to browse.`);
      return text(`${results.map(line).join("\n")}\n\nCall get_pattern with a slug for the full spec and code.`);
    }
    case "recommend_pattern": {
      const need = typeof args.need === "string" ? args.need.trim() : "";
      if (!need) return text("Describe the UI need in `need`, e.g. \"let people approve a deploy before the agent runs it\".", true);
      const results = searchPatterns(data.patterns, need, clampLimit(args.limit, 3, 5));
      if (results.length === 0) {
        return text("No pattern in the catalogue matches this need. Try describing it another way or browse with list_patterns. If nothing fits, say so rather than forcing a pattern.");
      }
      return text(`These candidates matched the wording of the need. The order is not a verdict: judge each one against the real situation.

1. Rule out any candidate whose "When not to use" describes the situation, and check its alternatives instead.
2. Pick the one whose "When to use" fits best, and tell the user why it beats the others.
3. Call get_pattern with its slug before implementing it.
4. If none fits, say so rather than forcing the closest one.

${results.map((p) => candidate(data, p)).join("\n\n")}`);
    }
    case "check_pattern":
    case "get_pattern": {
      const slug = typeof args.slug === "string" ? args.slug : "";
      const category = typeof args.category === "string" ? args.category : "";
      if (!slug.trim()) return text("Name a pattern in `slug`, e.g. \"tool-approval\". Use search_patterns or list_patterns to find one.", true);
      const found = resolvePattern(data, category, slug);
      if ("error" in found) return text(found.error, true);
      const { entry, note } = found;
      if (name === "check_pattern") {
        const rules = `# Check ${entry.title}

Go through these one at a time against the code, not from memory. When building, fix every rule that fails, then tell the user what you fixed and what can't be met here. When reviewing, list the rules it breaks and don't edit anything.

${checklist(entry)}`;
        return text(note ? `${note}\n\n${rules}` : rules);
      }
      const body =
        args.include_code === false
          ? `${entry.uxDoc.trim()}\n\nCode: ${entry.markdownUrl}`
          : await env.loadMarkdown(entry.markdownPath);
      return text(note ? `${note}\n\n${body}` : body);
    }
    default:
      return null;
  }
}

async function handle(env: McpEnv, message: JsonRpcRequest) {
  const { id, method } = message;
  const params = message.params ?? {};
  const ok = (result: unknown) => ({ jsonrpc: "2.0", id, result });
  const fail = (code: number, msg: string) => ({ jsonrpc: "2.0", id: id ?? null, error: { code, message: msg } });

  switch (method) {
    case "initialize": {
      const requested = typeof params.protocolVersion === "string" ? params.protocolVersion : "";
      return ok({
        protocolVersion: SUPPORTED_VERSIONS.includes(requested) ? requested : SUPPORTED_VERSIONS[0],
        capabilities: { tools: { listChanged: false } },
        serverInfo: SERVER_INFO,
        instructions: instructions(env.data),
      });
    }
    case "ping":
      return ok({});
    case "tools/list":
      return ok({ tools: tools(env.data) });
    case "tools/call": {
      const name = typeof params.name === "string" ? params.name : "";
      const args = (params.arguments ?? {}) as Record<string, unknown>;
      const result = await callTool(env, name, args);
      return result ? ok(result) : fail(-32602, `Unknown tool: ${name}`);
    }
    case "resources/list":
      return ok({ resources: [] });
    case "prompts/list":
      return ok({ prompts: [] });
    default:
      return fail(-32601, `Method not found: ${method}`);
  }
}

/** Handles a request to /mcp. `getEnv` is only called for JSON-RPC requests that need the catalogue. */
export async function handleMcp(request: Request, getEnv: () => Promise<McpEnv>): Promise<Response> {
  if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS });
  if (request.method !== "POST") {
    // No server-initiated stream: this server never sends requests or notifications.
    const body = request.method === "GET" ? "This MCP endpoint accepts JSON-RPC over POST (Streamable HTTP).\n" : null;
    return new Response(body, { status: 405, headers: { ...CORS, Allow: "POST, OPTIONS" } });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error" } }, { status: 400, headers: CORS });
  }

  const messages = (Array.isArray(body) ? body : [body]) as JsonRpcRequest[];
  if (messages.some((m) => !m || typeof m !== "object" || typeof m.method !== "string")) {
    // Responses from the client (we never send requests) or malformed input.
    const onlyResponses = messages.every((m) => m && typeof m === "object" && !("method" in m));
    if (onlyResponses) return new Response(null, { status: 202, headers: CORS });
    return Response.json({ jsonrpc: "2.0", id: null, error: { code: -32600, message: "Invalid Request" } }, { status: 400, headers: CORS });
  }

  // Notifications (no id) get no response.
  const requests = messages.filter((m) => m.id !== undefined && m.id !== null);
  if (requests.length === 0) return new Response(null, { status: 202, headers: CORS });

  // A failed catalogue or Markdown load is a JSON-RPC error, not a bare 500 page.
  const respond = async (m: JsonRpcRequest) => {
    try {
      return await handle(await getEnv(), m);
    } catch (error) {
      console.error(error);
      return { jsonrpc: "2.0", id: m.id, error: { code: -32603, message: "Internal error" } };
    }
  };
  const responses = await Promise.all(requests.map(respond));
  return Response.json(Array.isArray(body) ? responses : responses[0], { headers: CORS });
}
