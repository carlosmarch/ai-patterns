import { TEAMS } from "@/lib/teams";
import { MCP_FACTS, MCP_PROMPTS, MCP_TAGLINE, MCP_TOOL_DETAILS } from "@/app/mcp/content";
import { CLAUDE_CODE_MCP_COMMAND, MCP_JSON_CONFIG } from "@/lib/mcp-install";
import {
  ABSTRACT,
  AUTHOR,
  FIELD,
  KEYWORDS,
  LIMITATIONS,
  METHOD,
  NEXT_STEPS,
  OBJECTIVES,
  REFERENCES,
  RELATED_WORK,
  RESEARCH_GAP,
  RESEARCH_QUESTION,
  RESEARCH_STATEMENT,
  RESEARCH_SUBTITLE,
  RESEARCH_TITLE,
  SCOPE,
  SUB_QUESTIONS,
  getAnswers,
  getCitation,
  getCorpus,
  getHypotheses,
  getOutputs,
} from "@/lib/research";
import { getCategories, getEntryHref, getRegistryEntry, registry, type RegistryEntry } from "@/registry";
import { getJob, JOBS } from "@/registry/jobs";
import { componentSources } from "@/registry/sources.generated";

// Everything the site serves to agents instead of browsers — llms.txt,
// Markdown twins of the pages, the JSON API and the MCP server — is built
// from here, so all of them describe the registry the same way.

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://ai-patterns.app").replace(/\/$/, "");
export const SITE_NAME = "AI Patterns";
export const SITE_DESCRIPTION =
  "An open research project on how user experience changes as AI moves from answering to acting. Each pattern — tool approval, confidence indicators, agent handoff, error recovery, streaming answers and more — is observed in shipping products, written up as a UX spec (when to use, anatomy, behavior, content, accessibility) and paired with a copy-paste React implementation (Next.js, TypeScript, Tailwind v4, Motion, Radix).";
export const REPO_URL = "https://github.com/carlosmarch/ai-patterns";
export const INSTALL_SKILL = "/plugin marketplace add carlosmarch/ai-patterns\n/plugin install ai-patterns@ai-patterns";

export const abs = (pathname: string) => `${SITE_URL}${pathname}`;

export type PatternRef = Pick<RegistryEntry, "category" | "slug">;

export const patternUrl = (e: PatternRef) => abs(getEntryHref(e));
export const patternMarkdownUrl = (e: PatternRef) => `${patternUrl(e)}.md`;
export const patternJsonUrl = (e: PatternRef) => abs(`/api/patterns/${e.category}/${e.slug}`);

export const MARKDOWN_HEADERS = { "Content-Type": "text/markdown; charset=utf-8" };
export const TEXT_HEADERS = { "Content-Type": "text/plain; charset=utf-8" };

export function markdownResponse(body: string) {
  return new Response(body, { headers: MARKDOWN_HEADERS });
}

export async function readComponentSource(e: PatternRef) {
  const source = componentSources[`${e.category}/${e.slug}`];
  if (source === undefined) throw new Error(`No component source for ${e.category}/${e.slug}`);
  return source;
}

/** npm packages the component imports (skipping `react`, path aliases and relative imports). */
export function getDependencies(source: string) {
  const deps = new Set<string>();
  for (const [, spec] of source.matchAll(/from\s+["']([^"']+)["']/g)) {
    if (spec.startsWith(".") || spec.startsWith("@/")) continue;
    const name = spec.startsWith("@") ? spec.split("/").slice(0, 2).join("/") : spec.split("/")[0];
    if (name === "react" || name === "react-dom" || name === "next") continue;
    deps.add(name);
  }
  return [...deps].sort();
}

/** Internal helpers (e.g. `@/lib/utils`) the component imports, so an agent knows to bring them along. */
export function getLocalImports(source: string) {
  return [...source.matchAll(/from\s+["'](@\/[^"']+)["']/g)].map(([, spec]) => spec).filter((v, i, a) => a.indexOf(v) === i);
}

function seenInList(entry: RegistryEntry) {
  return entry.seenIn.map(({ team, source }) => ({ team: TEAMS.find((t) => t.id === team)?.name ?? team, source }));
}

export function summarize(entry: RegistryEntry) {
  return {
    slug: entry.slug,
    category: entry.category,
    job: entry.job,
    added: entry.added,
    title: entry.title,
    description: entry.description,
    url: patternUrl(entry),
    markdown: patternMarkdownUrl(entry),
    json: patternJsonUrl(entry),
    seenIn: seenInList(entry),
  };
}

export async function getPatternDetail(entry: RegistryEntry) {
  const code = await readComponentSource(entry);
  return {
    ...summarize(entry),
    spec: entry.uxDoc,
    code,
    dependencies: getDependencies(code),
    localImports: getLocalImports(code),
  };
}

/** The job facet with each job's patterns, in JOBS order. */
export function groupByJob() {
  return JOBS.map((job) => ({ ...job, patterns: registry.filter((e) => e.job === job.id) }));
}

export function groupByCategory() {
  return getCategories().map((category) => ({
    category,
    patterns: registry.filter((e) => e.category === category),
  }));
}

/** Rank patterns for a free-text query; title/slug hits outweigh description hits, which outweigh spec hits. */
export function searchPatterns(query: string, limit = 10) {
  const terms = query.toLowerCase().split(/[^a-z0-9]+/).filter((t) => t.length > 1);
  if (terms.length === 0) return [];
  return registry
    .map((entry) => {
      const head = `${entry.title} ${entry.slug} ${entry.category}`.toLowerCase();
      const desc = entry.description.toLowerCase();
      const spec = entry.uxDoc.toLowerCase();
      let score = 0;
      for (const t of terms) {
        if (head.includes(t)) score += 5;
        if (desc.includes(t)) score += 3;
        if (spec.includes(t)) score += 1;
      }
      return { entry, score };
    })
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((r) => r.entry);
}

export function resolvePattern(category: string, slug: string) {
  return getRegistryEntry(category, slug) ?? registry.find((e) => e.slug === slug);
}

// ---------------------------------------------------------------------------
// Markdown documents

const AGENT_ACCESS = `## For agents

- [llms.txt](${abs("/llms.txt")}): this index.
- [llms-full.txt](${abs("/llms-full.txt")}): every pattern's full spec in one file (code omitted).
- Markdown: append \`.md\` to any page URL (e.g. \`/patterns.md\`, \`/patterns/buttons/shiny-button.md\`).
- JSON API: [\`GET /api/patterns\`](${abs("/api/patterns")}) lists every pattern; \`GET /api/patterns/<category>/<slug>\` returns its spec, source code and npm dependencies.
- MCP server (Streamable HTTP, no auth): \`${abs("/mcp")}\` with tools \`list_patterns\` (filter by category or job), \`search_patterns\` and \`get_pattern\`.
- Claude Code skill — recommends and scaffolds patterns into a project:

\`\`\`
${INSTALL_SKILL}
\`\`\``;

// Categories say what kind of UI a pattern is; jobs say what it does for the
// user. Agents choosing by need ("make this trustworthy") should start here.
const JOBS_SECTION = () => `## Patterns by job

Every pattern also has one job — what it does for the user, across categories. Use it to shortlist by need.

${groupByJob()
  .map((j) => `- **${j.label}** (\`${j.id}\`, "${j.question}"): ${j.description} — ${j.patterns.map((e) => `\`${e.slug}\``).join(", ")}`)
  .join("\n")}`;

export function buildLlmsTxt() {
  const sections = groupByCategory()
    .map(
      ({ category, patterns }) =>
        `## ${category}\n\n${patterns.map((e) => `- [${e.title}](${patternMarkdownUrl(e)}): ${e.description}`).join("\n")}`
    )
    .join("\n\n");

  return `# ${SITE_NAME}

> ${SITE_DESCRIPTION}

Each pattern is a portable UX contract. Read its spec before implementing it — the "When not to use" and "Accessibility" sections are the contract; the Tailwind/Radix/Motion code is one default expression of it and can be re-expressed in any design system. Every pattern link below is the Markdown version: spec followed by the full \`component.tsx\`.

${AGENT_ACCESS}

${JOBS_SECTION()}

${sections}

## Optional

- [Home](${abs("/index.md")}): what the catalogue is.
- [Research thesis](${abs("/research.md")}): research questions, related work, method, results, discussion, limitations and outcomes.
- [Claude Code skill](${abs("/skill.md")}): install and use the skill.
- [MCP server](${abs("/mcp.md")}): connect it, its tools and prompts to try.
- [Source on GitHub](${REPO_URL}): the registry lives in \`src/registry/<category>/<slug>/\` (MIT).
`;
}

export function buildLlmsFullTxt() {
  const body = registry
    .map((e) => `<!-- ${e.category}/${e.slug} · ${patternUrl(e)} -->\n\n${e.uxDoc.trim()}\n\nCode: ${patternMarkdownUrl(e)}`)
    .join("\n\n---\n\n");
  return `# ${SITE_NAME} — full pattern specs

> ${SITE_DESCRIPTION}

${registry.length} patterns follow, each as its UX spec. The reference implementation for a pattern is in its Markdown page (linked after each spec) or at \`/api/patterns/<category>/<slug>\`.

---

${body}
`;
}

export function buildPatternsIndexMarkdown() {
  const sections = groupByCategory()
    .map(({ category, patterns }) => {
      const rows = patterns
        .map((e) => `| [${e.title}](${patternMarkdownUrl(e)}) | \`${e.slug}\` | ${e.description.replace(/\|/g, "\\|")} |`)
        .join("\n");
      return `## ${category}\n\n| pattern | slug | description |\n| --- | --- | --- |\n${rows}`;
    })
    .join("\n\n");
  return `# Patterns (${registry.length})

Every pattern in the ${SITE_NAME} catalogue, grouped by category. Open a pattern's Markdown page for its full UX spec and implementation.

HTML: ${abs("/patterns")}

${JOBS_SECTION()}

${sections}
`;
}

export async function buildPatternMarkdown(entry: RegistryEntry) {
  const code = await readComponentSource(entry);
  const deps = getDependencies(code);
  const local = getLocalImports(code);
  const seen = seenInList(entry);

  const meta = [
    `- Category: ${entry.category}`,
    `- Job: ${getJob(entry.job)?.label ?? entry.job} — ${getJob(entry.job)?.description ?? ""}`,
    `- Slug: \`${entry.slug}\``,
    `- HTML: ${patternUrl(entry)}`,
    `- JSON: ${patternJsonUrl(entry)}`,
    seen.length ? `- Seen in: ${seen.map((s) => `[${s.team}](${s.source})`).join(", ")}` : null,
  ]
    .filter(Boolean)
    .join("\n");

  // Lead with the spec's own "# Title", then the summary and links.
  const [heading, ...spec] = entry.uxDoc.trim().split("\n");
  const title = heading.startsWith("# ") ? heading : `# ${entry.title}`;
  const rest = heading.startsWith("# ") ? spec.join("\n").trim() : entry.uxDoc.trim();

  return `${title}

> ${entry.description}

${meta}

${rest}

## Implementation

Reference implementation (React, TypeScript, Tailwind v4, Motion, Radix). Keep every rule from the spec above; if the host project has its own design system, re-express the markup and motion in it rather than copying these classes.

${deps.length ? `npm dependencies: ${deps.map((d) => `\`${d}\``).join(", ")}\n\n` : ""}${local.length ? `Local imports to provide: ${local.map((d) => `\`${d}\``).join(", ")} (\`cn\` is the usual \`clsx\` + \`tailwind-merge\` helper).\n\n` : ""}\`\`\`tsx title="component.tsx"
${code.trim()}
\`\`\`
`;
}

export function buildHomeMarkdown() {
  return `# ${SITE_NAME}

> ${SITE_DESCRIPTION}

## ${RESEARCH_QUESTION}

${RESEARCH_STATEMENT}

Method: **observe** a pattern in products people already use, **specify** it as a portable UX contract, **test** it by giving the spec to agents. ${registry.length} patterns across ${getCategories().length} categories so far. Findings are provisional and get rewritten as products change. Led and maintained by [${AUTHOR.name}](${AUTHOR.url}); the full [research thesis](${abs("/research.md")}) covers related work, method, results and outcomes.

### Open questions

${JOBS.map((j) => `- "${j.question}" — ${j.description} ([${j.label}](${abs(`/patterns?job=${j.id}`)}))`).join("\n")}

- [Browse the patterns](${abs("/patterns.md")})
- [Claude Code skill](${abs("/skill.md")})
- [MCP server](${abs("/mcp.md")})
- [Source on GitHub](${REPO_URL})

${AGENT_ACCESS}
`;
}

export function buildResearchMarkdown() {
  const c = getCorpus();
  const list = (items: string[]) => items.map((i) => `- ${i}`).join("\n");
  return `# ${RESEARCH_TITLE}

*${RESEARCH_SUBTITLE}*

> A research thesis written and maintained in the open by [${AUTHOR.name}](${AUTHOR.url}) — independent research, ${FIELD}. More in [${AUTHOR.name}'s writing on AI](${AUTHOR.writingUrl}).

Status: working draft, open · Started: ${c.started} · Last revision: ${c.updated} · Corpus: ${c.total} patterns, ${c.categories} categories · Licence: MIT

HTML: ${abs("/research")}

## Abstract

**Background.** ${ABSTRACT.background}

**Aim.** ${ABSTRACT.aim}

**Method.** ${ABSTRACT.method}

**Results.** The corpus holds ${c.total} patterns across ${c.categories} categories, crediting ${c.teams} product teams; ${c.coverage}% are observed in at least one shipping product. Oversight and trust account for ${c.oversightShare}% of the corpus, and ${c.convergence[0].share}% of patterns have converged across three or more products.

**Keywords:** ${KEYWORDS.join(", ")}

## 1. Introduction

### 1.1 Motivation

${RESEARCH_STATEMENT}

### 1.2 Research questions

**${RESEARCH_QUESTION}**

${SUB_QUESTIONS.map((q) => `- **${q.id}.** ${q.text}`).join("\n")}

### 1.3 Objectives

${OBJECTIVES.map((o) => `- **${o.id}** (${o.rq}). ${o.text}`).join("\n")}

### 1.4 Scope and delimitations

In scope:

${list(SCOPE.in)}

Out of scope:

${list(SCOPE.out)}

## 2. Background and related work

${RELATED_WORK.map((r) => `### ${r.id} ${r.title}\n\n${r.body}`).join("\n\n")}

### 2.6 Research gap

${RESEARCH_GAP}

## 3. Methodology

${METHOD.map((m) => `### ${m.id} ${m.title}\n\n${m.body}`).join("\n\n")}

Coding scheme (job facet):

| job | the person asks | definition |
| --- | --- | --- |
${c.jobs.map((j) => `| ${j.label} | ${j.question} | ${j.description} |`).join("\n")}

## 4. Results

${c.total} patterns across ${c.categories} categories, crediting ${c.teams} product teams. ${c.observed} patterns (${c.coverage}%) cite at least one public source showing the pattern in a shipping product.

### 4.1 Composition by job

| job | n | share |
| --- | ---: | ---: |
${c.jobs.map((j) => `| ${j.label} | ${j.count} | ${j.share}% |`).join("\n")}

### 4.2 Convergence across products

| band | rule | n | share |
| --- | --- | ---: | ---: |
${c.convergence.map((b) => `| ${b.label} | ${b.rule} | ${b.count} | ${b.share}% |`).join("\n")}

Most widely shipped: ${c.mostShared.map((e) => `[${e.title}](${abs(`${getEntryHref(e)}.md`)}) (${e.teams})`).join(", ")}.

### 4.3 Corpus growth

| month | added | total |
| --- | ---: | ---: |
${c.growth.map((g) => `| ${g.month} | ${g.added} | ${g.total} |`).join("\n")}

## 5. Discussion

${getHypotheses(c).map((h) => `- **${h.id}. ${h.claim}** (${h.status}) ${h.evidence} *To test:* ${h.test}`).join("\n")}

## 6. Limitations and threats to validity

${LIMITATIONS.map((l) => `- **${l.title}** (${l.validity.toLowerCase()} validity). ${l.body}`).join("\n")}

## 7. Conclusions and outcomes

### 7.1 Answers to the research questions

${getAnswers(c).map((a) => `- **${a.id}** (${a.status}). ${a.answer}`).join("\n")}

### 7.2 Research outputs

${getOutputs(c).map((o) => `- **${o.title}** — ${o.kind}, delivers ${o.objective}. ${o.body}`).join("\n")}

### 7.3 Future work

${list(NEXT_STEPS)}

## References

${REFERENCES.map((r) => `${r.id}. ${r.text}`).join("\n")}

## Appendix A. Citation

\`\`\`bibtex
${getCitation(c)}
\`\`\`

Propose a pattern: ${REPO_URL}/issues/new
`;
}

export function buildSkillMarkdown() {
  return `# The ai-patterns skill

A Claude Code plugin that turns your coding agent into a design-engineering expert for AI product UI. It shortlists patterns from this catalogue, weighs each one's "When to use" against its "When not to use", and scaffolds the one that fits — in this catalogue's Tailwind v4 + Radix + Motion default or re-expressed in the host project's own design system.

## Install

\`\`\`
${INSTALL_SKILL}
\`\`\`

## Commands

- \`/ai-patterns list\` — every pattern, grouped by category.
- \`/ai-patterns review\` — scan a project for hand-rolled UI a catalogue pattern could replace (read-only).
- \`/ai-patterns apply\` (or just describe what you need) — recommend and scaffold a pattern.

HTML: ${abs("/skill")}
`;
}

export function buildMcpMarkdown() {
  return `# The ai-patterns MCP server

${MCP_TAGLINE}

## Connect

Server URL (Streamable HTTP, no auth): \`${abs("/mcp")}\`

Claude Code:

\`\`\`
${CLAUDE_CODE_MCP_COMMAND}
\`\`\`

Claude Desktop and claude.ai: Settings → Connectors → Add custom connector, then paste the URL.

Other clients:

\`\`\`json
${MCP_JSON_CONFIG}
\`\`\`

## Tools

${MCP_TOOL_DETAILS.map((t) => `- \`${t.name}\`: ${t.body} Arguments: ${t.args}.`).join("\n")}

## Prompts to try

${MCP_PROMPTS.map((p) => `- ${p.title}: ${p.prompt}`).join("\n")}

## Good to know

${MCP_FACTS.map((f) => `- ${f.title}: ${f.body}`).join("\n")}

On Claude Code, the [skill](${abs("/skill.md")}) adds a recommend, review and scaffold workflow.

HTML: ${abs("/mcp")}
`;
}
