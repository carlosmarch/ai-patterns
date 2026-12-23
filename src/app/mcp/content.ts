// Copy for the MCP server, shared by the /mcp page and its Markdown twin
// (buildMcpMarkdown in src/lib/agent.ts) so both always say the same thing.

export const MCP_TAGLINE =
  "Connect once and your agent can search the catalogue, read a pattern's spec and pull its code, right when it needs them.";

export const MCP_TOOL_DETAILS = [
  {
    name: "recommend_pattern",
    body: "Takes a UI need and returns the closest patterns, each with when to use it, when not to and its alternatives, so your agent can pick one and say why.",
    args: "need, limit (optional)",
  },
  {
    name: "search_patterns",
    body: "Finds patterns for a UI need described in plain words, best match first.",
    args: "query, limit (optional)",
  },
  {
    name: "get_pattern",
    body: "Returns one pattern's full UX spec, with its React code and what to install for it, unless you leave the code out.",
    args: "slug (or title), category (optional), include_code (optional)",
  },
  {
    name: "check_pattern",
    body: "Returns a pattern's rules as a short list, so your agent can check its own work or review what you already have. It never sees your code.",
    args: "slug (or title), category (optional)",
  },
  {
    name: "list_patterns",
    body: "Lists the whole catalogue, or only one category (the kind of UI) or one job (what it does for people, like oversee or recover).",
    args: "category (optional), job (optional)",
  },
];

export const MCP_RECOMMEND_INTRO =
  "Your agent describes the need and recommend_pattern returns up to three candidates (or five, if it asks). The server doesn't decide: it hands over the rules, and your agent weighs them against your project.";

export const MCP_RECOMMEND_STEPS = [
  { title: "Describe the need", body: "What people need to know or do, and when. One need at a time works best." },
  { title: "Rule out poor fits", body: "Each candidate says when not to use it and which pattern to use instead." },
  { title: "Pick one, or none", body: "Your agent explains its choice, then gets the full spec and code. If nothing fits, it should say so." },
];

/** A real recommend_pattern call. The reasons paraphrase each pattern's spec. */
export const MCP_RECOMMEND_EXAMPLE = {
  need: "let people approve a deploy before the agent runs it",
  candidates: [
    {
      title: "Tool Approval",
      href: "/patterns/permissions/tool-approval",
      picked: true,
      reason: "Made for a single action that's hard to undo, asked right where it would happen.",
    },
    {
      title: "Plan Review",
      href: "/patterns/agents/plan-review",
      picked: false,
      reason: "Made for approving a whole plan. Its spec points to Tool Approval for a single action.",
    },
    {
      title: "Access Request",
      href: "/patterns/permissions/access-request",
      picked: false,
      reason: "Made for access that outlasts the action. Deploying once changes no settings.",
    },
  ],
};

export const MCP_PROMPTS = [
  {
    title: "Choose a pattern",
    prompt:
      "Use ai-patterns to recommend a way to show that a long agent task is still working. Tell me which pattern you'd pick and why you ruled out the others.",
  },
  {
    title: "Build one",
    prompt:
      "Get the tool-approval pattern from ai-patterns and use it to ask me before the agent deploys a preview. Keep its behavior and accessibility rules, but use our own components.",
  },
  {
    title: "Check what you have",
    prompt:
      "Use check_pattern from ai-patterns to check our loading state against thinking-loader. List what breaks the spec and don't edit anything.",
  },
];

export const MCP_FACTS = [
  { title: "Read-only", body: "Every tool only reads the catalogue. The server can't see or change your project." },
  { title: "No account", body: "There's no sign-in and no API key. Add the URL and it works." },
  { title: "Always current", body: "It's built from the same source as this site, so a new pattern is there as soon as it's published." },
];
