import { CodeBlock } from "@/components/code-block";
import { CopyButton } from "@/components/copy-button";
import { McpInstallButtons } from "@/components/mcp-install-buttons";
import { CLAUDE_CODE_MCP_COMMAND, MCP_JSON_CONFIGS, MCP_TOOLS, MCP_URL } from "@/lib/mcp-install";

// Everything needed to connect the /mcp server: the URL, one-click installs
// for Cursor and VS Code, the Claude Code command and a generic JSON config.
// A server component, so the snippets are highlighted at build time.
export function McpInstall({
  page,
  showTools = true,
}: {
  page: string;
  /** Name the tools in the footnote. Off where the page describes them itself. */
  showTools?: boolean;
}) {
  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <div className="flex items-center gap-2 rounded-lg border bg-muted/40 py-1.5 pr-1.5 pl-3">
          <span className="sr-only">Server URL</span>
          <code className="min-w-0 flex-1 truncate font-mono text-sm">{MCP_URL}</code>
          <CopyButton text={MCP_URL} trackAs="mcp_config" />
        </div>
        <McpInstallButtons page={page} />
      </div>

      <div className="space-y-2">
        <p className="text-sm font-medium">Claude Code</p>
        <CodeBlock code={CLAUDE_CODE_MCP_COMMAND} lang="bash" trackAs="mcp_config" />
      </div>

      <div className="space-y-2">
        <p className="text-sm font-medium">Claude Desktop &amp; claude.ai</p>
        <p className="text-sm text-muted-foreground">
          Customize → Connectors → Add → <span className="text-foreground">Add custom connector</span>, then paste the URL above. On Team
          and Enterprise plans, an Owner adds it for everyone.
        </p>
      </div>

      {MCP_JSON_CONFIGS.map(({ client, code }) => (
        <div key={client} className="space-y-2">
          <p className="text-sm font-medium">{client}</p>
          {/* JSON is a valid TS expression, so the tsx grammar highlights it without bundling another. */}
          <CodeBlock code={code} lang="tsx" trackAs="mcp_config" />
        </div>
      ))}

      <p className="text-sm text-muted-foreground">
        Read-only, no auth, Streamable HTTP.
        {showTools && (
          <>
            {" "}
            Tools:{" "}
            {MCP_TOOLS.map((tool, i) => (
              <span key={tool}>
                {i > 0 && ", "}
                <code className="font-mono text-xs text-foreground">{tool}</code>
              </span>
            ))}
            .
          </>
        )}
      </p>
    </div>
  );
}
