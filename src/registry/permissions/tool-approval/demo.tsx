"use client";

import { Plug } from "lucide-react";

import { ToolApproval } from "./component";

export default function ToolApprovalDemo() {
  return (
    <ToolApproval
      icon={Plug}
      toolName="publish_files"
      summary="Publish the scout report as a page (Artifacts MCP)"
      paramsLabel="What Claude sent"
      params={[
        { name: "title", value: "Scout report · 17 Dec" },
        { name: "base_version", value: "v14" },
        { name: "slug", value: "scout-report" },
        {
          name: "files",
          value: [
            {
              name: "1",
              value: [
                { name: "as", value: "index.md" },
                { name: "path", value: "research/scout/2026-12-17.md" },
              ],
            },
            {
              name: "2",
              value: [
                { name: "as", value: "sources.json" },
                { name: "path", value: "research/sources.json" },
              ],
            },
          ],
        },
      ]}
      className="w-full max-w-md"
    />
  );
}
