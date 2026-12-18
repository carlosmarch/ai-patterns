"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";

import { AutomationReceipt, type ReceiptStep } from "./component";

const RUNS: { label: string; steps: ReceiptStep[] }[] = [
  {
    label: "How the scout routed a new finding",
    steps: [
      {
        kind: "card",
        id: "finding",
        label: "Scout finding · research/scout/2026-12-18.md",
        title: "A step-by-step receipt for one automated run",
        detail: "“Each step says what it decided and why, then hands off to a person.”",
      },
      { kind: "check", id: "dupe", label: "Not in the registry yet" },
      {
        kind: "card",
        id: "verdict",
        label: "Claude reads it, in seconds",
        working: "Comparing it with the catalogue…",
        title: "High fit · Agents pattern",
        level: 3,
        detail: "Close to Agent Run Card, but it explains each decision and ends on a hand-off.",
      },
      { kind: "check", id: "route", label: "A good fit, so it goes to the scout PR" },
      {
        kind: "delivery",
        id: "pr",
        from: "Scout",
        time: "now",
        message: "Automation Receipt is worth adding to the catalogue.",
        detail: "High fit · agents · job: trust · nearest: Agent Run Card",
        actions: [
          { id: "add", label: "Add to registry" },
          { id: "report", label: "Open report" },
          { id: "no", label: "Not a fit" },
        ],
      },
    ],
  },
  {
    label: "How the scout routed a repeat finding",
    steps: [
      {
        kind: "card",
        id: "finding",
        label: "Scout finding · research/scout/2026-12-18.md",
        title: "A pill that shows how much of the context window is used",
        detail: "“A ring fills as the chat grows; hover it for the token count.”",
      },
      { kind: "check", id: "dupe", label: "Already in the registry as Context Usage", result: "stop" },
    ],
  },
];

const REPLIES: Record<string, string> = {
  add: "Added to the PR checklist: a new entry in src/registry/index.ts.",
  report: "Opening research/scout/2026-12-18.md at this finding.",
  no: "Marked not a fit. The scout won't raise it again.",
};

export default function AutomationReceiptDemo() {
  const [run, setRun] = React.useState(0);
  const [round, setRound] = React.useState(0);
  const [reply, setReply] = React.useState<string | null>(null);
  const timers = React.useRef<number[]>([]);

  React.useEffect(() => () => timers.current.forEach(window.clearTimeout), []);

  const next = (ms: number) => {
    timers.current.forEach(window.clearTimeout);
    timers.current = [
      window.setTimeout(() => {
        setReply(null);
        setRun((r) => (r + 1) % RUNS.length);
        setRound((r) => r + 1);
      }, ms),
    ];
  };

  const current = RUNS[run];

  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <div className="min-h-[27rem]">
        <AutomationReceipt
          key={round}
          label={current.label}
          steps={current.steps}
          onComplete={() => {
            // The repeat finding stops early; move on by itself. The new one waits for a click.
            if (run === 1) next(2600);
            else next(9000);
          }}
          onAction={(a) => {
            setReply(REPLIES[a.id]);
            next(2800);
          }}
        />
      </div>
      <div className="h-5">
        <AnimatePresence mode="wait">
          {reply && (
            <motion.p
              key={reply}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="text-center text-xs text-muted-foreground"
            >
              {reply}
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
