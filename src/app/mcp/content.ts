// Copy for the MCP server, shared by the /mcp page and its Markdown twin
// (buildMcpMarkdown in src/lib/agent.ts) so both always say the same thing.

export const MCP_TAGLINE =
  "Connect once and your agent can search the catalogue, read a pattern's spec and pull its code, right when it needs them.";

export const MCP_TOOL_DETAILS = [
  {
    name: "search_patterns",
    body: "Finds patterns for a UI need described in plain words, best match first.",
    args: "query, limit (optional)",
  },
  {
    name: "get_pattern",
    body: "Returns one pattern's full UX spec, with its React code and npm dependencies unless you leave the code out.",
    args: "slug, category (optional), include_code (optional)",
  },
  {
    name: "list_patterns",
    body: "Lists the whole catalogue, or only one category or one job.",
    args: "category (optional), job (optional)",
  },
];

export const MCP_PROMPTS = [
  {
    title: "Find a pattern",
    prompt:
      "Search ai-patterns for a way to show that a long agent task is still working. Compare the best two using their \"When not to use\" sections.",
  },
  {
    title: "Build one",
    prompt:
      "Get the tool-approval pattern from ai-patterns and use it to ask me before the agent deploys a preview. Keep its behavior and accessibility rules, but use our own components.",
  },
  {
    title: "Check what you have",
    prompt:
      "Read the thinking-loader spec from ai-patterns, then check our loading state against it. List what breaks the spec and don't edit anything.",
  },
];

export const MCP_FACTS = [
  { title: "Read-only", body: "Every tool only reads the catalogue. The server can't see or change your project." },
  { title: "No account", body: "There's no sign-in and no API key. Add the URL and it works." },
  { title: "Always current", body: "It's built from the same source as this site, so a new pattern is there as soon as it's published." },
];
