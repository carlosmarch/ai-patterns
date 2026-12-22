#!/usr/bin/env node
// `npm run search:check` — checks that realistic queries still find the right
// pattern. Reads the catalogue from the last `npm run build`, and rebuilds the
// search terms from it, so changes to src/lib/search.ts need no new build.
//
// Each case is a query and the slugs that would be a good answer: one of them
// must be in the top 3. [] means the query must find nothing. Every pattern's
// own title and slug must also find it first.

import { existsSync, readFileSync } from "node:fs";

import { buildSearchTerms, searchPatterns } from "../src/lib/search.ts";

const TOP = 3;

const CASES = [
  ["approve a tool call", "tool-approval"],
  ["show the agent is thinking", "thinking-loader"],
  ["ask permission before deleting files", "tool-approval", "access-request"],
  ["let the user undo what the agent did", "checkpoint-restore", "diff-summary"],
  ["spinner while waiting", "thinking-loader"],
  ["how much will this cost", "cost-estimate"],
  ["the model is not sure about its answer", "confidence-indicator"],
  ["upload a file", "attachment-chip", "drop-overlay"],
  ["tool aproval", "tool-approval"],
  ["review a code diff", "diff-tabs", "diff-summary"],
  ["stop the response while it streams", "stop-generation-button"],
  ["cite sources in an answer", "inline-citation", "sources-stack", "streaming-text"],
  ["we ran out of quota", "rate-limit"],
  ["switch between models", "model-picker"],
  ["the user is offline", "connectivity-error"],
  ["ask the user for an API key", "secret-request"],
  ["what does the assistant remember about me", "memory-panel"],
  ["show several agents working in parallel", "multi-agent-trace"],
  ["microphone recording", "listening-state", "voice-waveform"],
  ["label content as made by AI", "ai-disclosure-badge"],
  ["compare two answers side by side", "response-compare"],
  ["keyboard shortcut to jump anywhere", "command-palette"],
  ["edit the plan before the agent runs", "plan-review"],
  ["how full is the context window", "context-usage"],
  ["bake sourdough bread"],
  ["the and of it"],
  ["loading indicator", "thinking-loader", "analysis-list", "drawing-icon"],
  ["response got cut off halfway", "partial-response"],
  ["invite a teammate", "invite-members"],
  ["share a conversation with a link", "share-session"],
  ["suggest what to ask next", "follow-up-list"],
  ["let me take over the browser from the agent", "take-control"],
  ["temporary chat that isn't saved", "incognito-toggle"],
  ["autocomplete my prompt", "prompt-autocomplete"],
  ["show command output", "terminal-stream", "background-tasks"],
  ["filter a table with natural language", "describe-filters", "natural-language-query"],
  ["thumbs up and down", "response-actions", "chat-bubble"],
  ["schedule something for later", "scheduled-task"],
  ["how much freedom the agent has", "autonomy-mode"],
  ["go back to an earlier version of the code", "checkpoint-restore"],
  ["generation failed, try again", "generation-error"],
  ["conection lost", "connectivity-error"],
  ["who else is viewing this", "collaborative-presence"],
  ["drag and drop files", "drop-overlay", "attachment-chip"],
  ["queue messages while the agent is busy", "message-queue"],
  ["first time setup steps", "setup-checklist", "prompt-onboarding"],
  ["progress bar for a long running job", "analysis-list", "agent-run-card", "thinking-loader"],
  ["pick which AI model to use", "model-picker"],
  ["human approval before publishing", "publish-gate", "tool-approval"],
  ["let people correct extracted data", "ai-review-panel", "ai-fill-drawer"],
  ["improve a badly written prompt", "prompt-enhancer", "prompt-quality"],
  ["shorten or rephrase the output", "refinement-controls"],
  ["agent asks a multiple choice question", "composer-question", "human-in-the-loop", "clarifying-questions"],
  ["grant access to a local folder", "folder-access"],
  ["show what changed after the agent finished", "next-step-card", "diff-summary"],
  ["slash commands and mentions in the input", "prompt-bar", "prompt-bar-pro", "context-chips", "instruction-tools"],
  ["call transcript with speaker names", "live-transcript"],
  ["preview generated html", "code-preview", "artifact-panel"],
  ["agent declined my message", "rejected-prompt-restore"],
  ["reopen an old session", "archived-session"],
  ["why did the automation do this", "automation-receipt"],
  ["connect an MCP server", "connector-panel"],
  ["zoom into a thumbnail", "image-peek"],
  ["fill in the blanks prompt", "prompt-template"],
  ["hand off to a human when the customer stops replying", "wait-time-handoff"],
  ["is this source reliable", "source-trust-card"],
  ["trigger an agent from a webhook", "agent-triggers", "trigger-condition"],
  ["javascript error with stack trace", "console-error-card"],
  ["highlight text to ask about it", "selection-actions"],
  ["retry the answer", "response-actions", "chat-bubble", "partial-response", "generation-error"],
  ["animated glow around the input", "border-beam"],
  // Sentence-length needs, as recommend_pattern gets them.
  ["let people approve a deploy before the agent runs it", "tool-approval", "publish-gate", "plan-review"],
  ["Our chat shows a bare spinner for 30 seconds while the agent runs tools and users think it is frozen", "thinking-loader", "tool-call-chip"],
  ["People need to see how sure the model is about each value it extracted from a contract", "confidence-indicator", "ai-review-panel"],
  ["Users hit their monthly limit and need to know when they can send messages again", "rate-limit"],
  ["Someone wants to roll the project back to before the agent's last change broke the build", "checkpoint-restore"],
];

const dataFile = new URL("../out/api/mcp-data.json", import.meta.url);
if (!existsSync(dataFile)) {
  console.error("search:check: out/api/mcp-data.json not found — run `npm run build` first.");
  process.exit(1);
}
const patterns = JSON.parse(readFileSync(dataFile, "utf8")).patterns.map((p) => ({ ...p, terms: buildSearchTerms(p) }));
const slugs = new Set(patterns.map((p) => p.slug));

let failed = 0;
let failedNames = 0;
for (const [query, ...expected] of CASES) {
  const unknown = expected.filter((slug) => !slugs.has(slug));
  const found = searchPatterns(patterns, query, TOP).map((p) => p.slug);
  const ok = unknown.length === 0 && (expected.length === 0 ? found.length === 0 : expected.some((slug) => found.includes(slug)));
  if (ok) continue;
  failed++;
  console.error(`✗ "${query}"\n  expected ${expected.join(" or ") || "nothing"}\n  found    ${found.join(", ") || "nothing"}`);
  if (unknown.length > 0) console.error(`  not in the catalogue: ${unknown.join(", ")}`);
}
for (const { title, slug } of patterns) {
  for (const name of new Set([title, slug])) {
    const [first] = searchPatterns(patterns, name, 1);
    if (first?.slug === slug) continue;
    failedNames++;
    console.error(`✗ "${name}" should find ${slug} first, found ${first?.slug ?? "nothing"}`);
  }
}
console.log(`search:check: ${CASES.length - failed} of ${CASES.length} queries found the right pattern`);
console.log(`search:check: ${failedNames || "no"} pattern names failed to find their own pattern first`);
process.exit(failed || failedNames ? 1 : 0);
