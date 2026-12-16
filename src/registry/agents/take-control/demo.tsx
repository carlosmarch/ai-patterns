"use client";

import * as React from "react";
import { Check, Copy, Search } from "lucide-react";

import { cn } from "@/lib/utils";
import { TakeControl, type Controller } from "./component";

type Tab = "preview" | "code" | "specs";

interface Step {
  target: string;
  status: string;
  /** What the click does to the page. */
  apply: (page: PageState) => PageState;
}

interface PageState {
  tab: Tab;
  copied: boolean;
  query: string;
}

const START: PageState = { tab: "preview", copied: false, query: "" };

const STEPS: Step[] = [
  {
    target: '[data-target="preview"]',
    status: "Checking the Thinking Loader preview",
    apply: () => START,
  },
  {
    target: '[data-target="code"]',
    status: "Opening the Code tab",
    apply: (p) => ({ ...p, tab: "code" }),
  },
  {
    target: '[data-target="copy"]',
    status: "Trying the Copy button",
    apply: (p) => ({ ...p, copied: true }),
  },
  {
    target: '[data-target="search"]',
    status: "Searching for Cost Estimate",
    apply: (p) => ({ ...p, query: "Cost Estimate" }),
  },
];

const URL = "claude-gifted-lovelace-ai-patterns.carlosmarchinfo.workers.dev/patterns/loaders/thinking-loader";

export default function TakeControlDemo() {
  const [controller, setController] = React.useState<Controller>("agent");
  const [step, setStep] = React.useState(0);
  const [page, setPage] = React.useState<PageState>(START);
  const [resumed, setResumed] = React.useState(false);

  // The agent works through its steps only while it has control.
  React.useEffect(() => {
    if (controller !== "agent") return;
    const click = window.setTimeout(() => setPage((p) => STEPS[step].apply(p)), 900);
    const next = window.setTimeout(() => {
      setResumed(false);
      setStep((s) => (s + 1) % STEPS.length);
    }, 2200);
    return () => {
      window.clearTimeout(click);
      window.clearTimeout(next);
    };
  }, [controller, step]);

  React.useEffect(() => {
    if (!page.copied) return;
    const t = window.setTimeout(() => setPage((p) => ({ ...p, copied: false })), 1400);
    return () => window.clearTimeout(t);
  }, [page.copied]);

  return (
    <div className="w-full max-w-md">
      <TakeControl
        controller={controller}
        onControllerChange={(next) => {
          setController(next);
          if (next === "agent") setResumed(true);
        }}
        url={URL}
        agentName="Claude"
        status={resumed ? "Picking up where you left off" : STEPS[step].status}
        cursorTarget={STEPS[step].target}
        learnMoreHref="#"
      >
        <div className="flex h-64 flex-col gap-3 p-4 text-sm">
          <div className="flex items-center justify-between gap-3">
            <span className="text-xs font-semibold">ai-patterns</span>
            <label
              data-target="search"
              className="flex h-7 w-40 items-center gap-1.5 rounded-md border bg-card px-2 text-xs"
            >
              <Search aria-hidden className="size-3 shrink-0 text-muted-foreground" />
              <input
                value={page.query}
                onChange={(e) => setPage((p) => ({ ...p, query: e.target.value }))}
                placeholder="Search patterns"
                aria-label="Search patterns"
                className="w-full min-w-0 bg-transparent outline-none placeholder:text-muted-foreground"
              />
            </label>
          </div>

          <div>
            <p className="text-[11px] text-muted-foreground">Oversee / Loaders</p>
            <p className="flex items-center gap-2 text-base font-semibold">
              Thinking Loader
              <span className="rounded-full border px-1.5 text-[10px] font-medium text-muted-foreground">New</span>
            </p>
          </div>

          <div role="tablist" className="flex gap-1 border-b">
            {(
              [
                ["preview", "Preview"],
                ["code", "Code"],
                ["specs", "UX specs"],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                role="tab"
                data-target={id}
                aria-selected={page.tab === id}
                onClick={() => setPage((p) => ({ ...p, tab: id }))}
                className={cn(
                  "-mb-px border-b-2 px-2 pb-1.5 text-xs transition-colors",
                  page.tab === id
                    ? "border-foreground font-medium text-foreground"
                    : "border-transparent text-muted-foreground hover:text-foreground"
                )}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="relative flex-1 rounded-lg border bg-card p-3">
            {page.tab === "preview" && (
              <div className="flex h-full flex-col justify-center gap-2">
                <p className="text-xs text-muted-foreground">Thinking…</p>
                <div className="h-2 w-3/4 animate-pulse rounded-full bg-muted" />
                <div className="h-2 w-1/2 animate-pulse rounded-full bg-muted" />
              </div>
            )}
            {page.tab === "code" && (
              <>
                <pre className="font-mono text-[11px] leading-relaxed text-muted-foreground">
                  {`export function ThinkingLoader({\n  label = "Thinking",\n}: ThinkingLoaderProps) {`}
                </pre>
                <button
                  type="button"
                  data-target="copy"
                  onClick={() => setPage((p) => ({ ...p, copied: true }))}
                  className="absolute right-2 top-2 inline-flex h-6 items-center gap-1 rounded-md border bg-background px-2 text-[11px]"
                >
                  {page.copied ? <Check className="size-3" /> : <Copy className="size-3" />}
                  {page.copied ? "Copied" : "Copy"}
                </button>
              </>
            )}
            {page.tab === "specs" && (
              <p className="text-xs text-muted-foreground">
                Summary — a shimmering label that tells people the model is working before the first token.
              </p>
            )}
          </div>
        </div>
      </TakeControl>
    </div>
  );
}
