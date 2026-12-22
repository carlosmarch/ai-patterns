import type { Metadata } from "next";
import Link from "next/link";

import { CodeBlock } from "@/components/code-block";
import { McpInstall } from "@/components/mcp-install";
import { Showcase, ShowcaseLogo } from "@/components/showcase";
import { SITE_SHARE_IMAGE } from "@/lib/share";
import { registry } from "@/registry";
import { getShowcaseTiles } from "../skill/showcase-tiles";
import { MCP_FACTS, MCP_PROMPTS, MCP_TAGLINE, MCP_TOOL_DETAILS } from "./content";

// This page shares its URL with the MCP endpoint: worker/index.ts answers MCP
// clients at /mcp and serves this page to everyone else.

const title = "MCP server — AI Patterns";
const description = "Connect the AI Patterns MCP server to Cursor, VS Code, Claude and any other MCP client.";

export const metadata: Metadata = {
  title,
  description,
  openGraph: { siteName: "AI Patterns", title, description, url: "/mcp", images: SITE_SHARE_IMAGE },
  alternates: { types: { "text/markdown": "/mcp.md", "text/plain": "/llms.txt" } },
};

export default function McpPage() {
  return (
    <>
      <Showcase tiles={getShowcaseTiles()}>
        <ShowcaseLogo beam />
        <p className="mt-6 text-sm font-medium text-muted-foreground">MCP server</p>
        <h1 className="mt-2 text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
          {registry.length} patterns, in any MCP client
        </h1>
        <p className="mt-4 max-w-lg text-pretty text-muted-foreground sm:text-lg">{MCP_TAGLINE}</p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <a
            href="#connect"
            className="inline-flex h-11 items-center rounded-full bg-foreground px-5 text-[15px] font-medium text-background transition-transform hover:scale-[1.03] active:scale-[0.98]"
          >
            Connect the server
          </a>
          <Link
            href="/patterns"
            className="inline-flex h-11 items-center rounded-full border bg-background px-5 text-[15px] font-medium transition-colors hover:bg-muted"
          >
            Browse patterns
          </Link>
        </div>
      </Showcase>

      <main className="mx-auto w-full max-w-3xl px-6 pt-14 pb-16">
        <section id="connect" className="scroll-mt-20">
          <h2 className="text-xl font-semibold tracking-tight">Connect</h2>
          <p className="mt-2 text-muted-foreground">Use a one-click install, or add the URL to your client yourself.</p>
          <div className="mt-6">
            <McpInstall page="mcp" showTools={false} />
          </div>
        </section>

        <section className="mt-16">
          <h2 className="text-xl font-semibold tracking-tight">What your agent can do</h2>
          <ul className="mt-6 divide-y rounded-lg border">
            {MCP_TOOL_DETAILS.map((tool) => (
              <li key={tool.name} className="p-5">
                <h3 className="font-mono text-sm font-medium">{tool.name}</h3>
                <p className="mt-1.5 text-sm text-muted-foreground">{tool.body}</p>
                <p className="mt-3 font-mono text-xs text-muted-foreground">{tool.args}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className="mt-16">
          <h2 className="text-xl font-semibold tracking-tight">Prompts to try</h2>
          <p className="mt-2 text-muted-foreground">Paste one into your agent once the server is connected.</p>
          <div className="mt-6 space-y-6">
            {MCP_PROMPTS.map((example) => (
              <div key={example.title} className="space-y-2">
                <h3 className="text-sm font-medium">{example.title}</h3>
                <div className="[&_pre]:pr-14">
                  <CodeBlock code={example.prompt} lang="markdown" wrap />
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-16 grid gap-4 sm:grid-cols-3">
          {MCP_FACTS.map((fact) => (
            <div key={fact.title} className="rounded-lg border p-5">
              <h2 className="font-medium">{fact.title}</h2>
              <p className="mt-1.5 text-sm text-muted-foreground">{fact.body}</p>
            </div>
          ))}
        </section>

        <section className="mt-16 border-t pt-8">
          <h2 className="text-xl font-semibold tracking-tight">On Claude Code?</h2>
          <p className="mt-2 text-muted-foreground">
            The server gives your agent the specs and code. The skill adds a workflow on top: it recommends a pattern,
            reviews your project and scaffolds the result.{" "}
            <Link href="/skill" className="text-foreground underline underline-offset-4">
              See the skill
            </Link>
          </p>
        </section>
      </main>
    </>
  );
}
