"use client";

import * as React from "react";
import { RotateCcw } from "lucide-react";

import { SecretRequest } from "./component";

export default function SecretRequestDemo() {
  const [run, setRun] = React.useState(0);
  const [done, setDone] = React.useState(false);

  return (
    <div className="flex w-full max-w-md flex-col items-center gap-3">
      <SecretRequest
        key={run}
        requester="Claude"
        host="api.anthropic.com"
        reason="npm run scout calls the Claude API to search the products in research/sources.json."
        storage="Saved to this session's environment. Every session there can use it and reach api.anthropic.com, including other people's if the environment is shared."
        fieldLabel="API key"
        defaultName="Anthropic API key"
        // In a real product this goes to the secret store, never to the agent.
        onSave={() => {}}
        onOutcome={() => setDone(true)}
      />
      {done && (
        <button
          type="button"
          onClick={() => {
            setDone(false);
            setRun((r) => r + 1);
          }}
          className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
        >
          <RotateCcw className="size-3.5" />
          Ask again
        </button>
      )}
    </div>
  );
}
