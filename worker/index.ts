import { handleMcp, type McpData, type McpEnv } from "../src/lib/mcp";

// Cloudflare Worker for the static site in out/ (see wrangler.jsonc).
//
// Static assets are served without running this Worker, so pages, the .md
// twins, the JSON API and llms.txt cost no Worker CPU — the free plan only
// allows 10 ms per request, which a Next.js server can't meet. The Worker
// only runs for /mcp (`run_worker_first` in wrangler.jsonc) and requests no
// file matches: the /api/patterns index and 404s.
//
// /mcp is both the MCP endpoint and a page about it (src/app/mcp/page.tsx).

type Env = { ASSETS: { fetch(input: Request | string): Promise<Response> } };

let mcpEnv: Promise<McpEnv> | undefined;

function getMcpEnv(env: Env, origin: string) {
  mcpEnv ??= (async () => {
    const res = await env.ASSETS.fetch(`${origin}/api/mcp-data.json`);
    if (!res.ok) throw new Error(`Failed to load /api/mcp-data.json (${res.status})`);
    const data = (await res.json()) as McpData;
    return {
      data,
      async loadMarkdown(path: string) {
        const md = await env.ASSETS.fetch(`${origin}${path}`);
        if (!md.ok) throw new Error(`Failed to load ${path} (${md.status})`);
        return md.text();
      },
    };
  })();
  // Don't cache a failed load.
  mcpEnv.catch(() => (mcpEnv = undefined));
  return mcpEnv;
}

// MCP clients POST, or GET with `Accept: text/event-stream` (the spec requires
// it). Any other GET is a browser or crawler that wants the page.
function wantsMcpPage(request: Request) {
  if (request.method !== "GET" && request.method !== "HEAD") return false;
  return !(request.headers.get("Accept") ?? "").includes("text/event-stream");
}

const worker = {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const path = url.pathname.replace(/\/+$/, "") || "/";

    if (path === "/mcp") {
      if (!wantsMcpPage(request)) return handleMcp(request, () => getMcpEnv(env, url.origin));
      const page = await env.ASSETS.fetch(request);
      const res = new Response(page.body, page);
      res.headers.append("Vary", "Accept");
      return res;
    }

    if (path === "/api/patterns") {
      const res = await env.ASSETS.fetch(`${url.origin}/api/patterns/index.json`);
      return new Response(res.body, {
        status: res.status,
        headers: { "Content-Type": "application/json; charset=utf-8", "Access-Control-Allow-Origin": "*" },
      });
    }

    // Anything else: let the assets layer answer (404.html for unknown paths).
    return env.ASSETS.fetch(request);
  },
};

export default worker;
