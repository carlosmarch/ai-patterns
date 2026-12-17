"use client";

import * as React from "react";
import { RotateCcw } from "lucide-react";

import { FolderAccess } from "./component";

export default function FolderAccessDemo() {
  const [run, setRun] = React.useState(0);
  const [done, setDone] = React.useState(false);

  return (
    <div className="flex w-full max-w-lg flex-col items-center gap-3">
      <FolderAccess
        key={run}
        requester="Claude"
        path="~/projects/ai-patterns/research/scout"
        summary="Claude can't change anything there, and files it uses leave your device."
        details={[
          { label: "Claude can", items: ["List the folder and open the scout reports in it"] },
          { label: "Claude can't", items: ["Create, change or delete files", "Open anything outside this folder"] },
          { label: "Leaves your device", items: ["Only the files Claude opens, sent to this cloud session"] },
        ]}
        onDecision={() => setDone(true)}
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
