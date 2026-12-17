"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Check, ChevronRight, FolderOpen, X } from "lucide-react";

import { cn } from "@/lib/utils";

export type FolderAccessDecision = "allow" | "decline";

export interface FolderAccessProps {
  /** Who is asking, e.g. "Claude". */
  requester: string;
  /** The exact folder, as the person knows it, e.g. "~/projects/ai-patterns/research/scout". */
  path: string;
  /** What the grant lets the agent do. Read-only grants say so in the title and the line below it. */
  access?: "read" | "edit";
  /** One line on the grant's limits and where data goes, e.g. "Claude can't change anything there, and files it uses leave your device." */
  summary: string;
  /** Optional detail, shown behind the chevron: what it can do, what it can't, and what leaves the device. */
  details?: { label: string; items: string[] }[];
  /** How long the grant lasts, e.g. "this session". Names the primary button. */
  duration?: string;
  onDecision?: (decision: FolderAccessDecision) => void;
  /** Called when the person ends an allowed grant from the resolved row. */
  onRevoke?: () => void;
  className?: string;
}

export function FolderAccess({
  requester,
  path,
  access = "read",
  summary,
  details,
  duration = "this session",
  onDecision,
  onRevoke,
  className,
}: FolderAccessProps) {
  const [state, setState] = React.useState<FolderAccessDecision | "revoked" | null>(null);
  const [open, setOpen] = React.useState(false);
  const reduceMotion = useReducedMotion();
  const titleId = React.useId();
  const descId = React.useId();
  const detailsId = React.useId();

  // ⌘ on Apple devices, Ctrl elsewhere; the server render assumes ⌘.
  const isMac = React.useSyncExternalStore(
    noopSubscribe,
    () => /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent),
    () => true
  );

  const verb = access === "read" ? "read" : "edit";
  const transition = reduceMotion ? { duration: 0 } : { duration: 0.2, ease: [0.22, 1, 0.36, 1] as const };

  function decide(next: FolderAccessDecision) {
    setState(next);
    onDecision?.(next);
  }

  // Shortcuts only work while focus is inside the card, so several prompts on a page never collide.
  function onKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Escape") {
      e.preventDefault();
      decide("decline");
    } else if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
      e.preventDefault();
      decide("allow");
    }
  }

  return (
    <div className={cn("w-full", className)}>
      <AnimatePresence mode="wait" initial={false}>
        {state ? (
          <motion.div
            key={`resolved-${state}`}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={transition}
            role="status"
            className="flex items-center gap-3 rounded-2xl border bg-card px-4 py-3"
          >
            <span
              className={cn(
                "flex size-8 shrink-0 items-center justify-center rounded-full",
                state === "allow"
                  ? "bg-emerald-100 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400"
                  : "bg-muted text-muted-foreground"
              )}
            >
              {state === "allow" ? <Check className="size-4" /> : <X className="size-4" />}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-medium">
                {state === "allow"
                  ? `${requester} can ${verb} ${path}`
                  : state === "revoked"
                    ? `Access ended · ${path}`
                    : `Declined · ${path}`}
              </p>
              <p className="truncate text-[11px] text-muted-foreground">
                {state === "allow" ? `Until the end of ${duration}` : `${requester} continues without it`}
              </p>
            </div>
            {state === "allow" && (
              <button
                type="button"
                onClick={() => {
                  setState("revoked");
                  onRevoke?.();
                }}
                className="shrink-0 rounded-full px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
              >
                End access
              </button>
            )}
          </motion.div>
        ) : (
          <motion.section
            key="pending"
            role="alertdialog"
            aria-labelledby={titleId}
            aria-describedby={descId}
            onKeyDown={onKeyDown}
            initial={reduceMotion ? false : { opacity: 0, y: 8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            transition={transition}
            className="overflow-hidden rounded-2xl border bg-card"
          >
            <div className="flex items-start gap-3 px-4 pt-4">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted text-foreground">
                <FolderOpen className="size-4.5" />
              </span>
              <div className="min-w-0 flex-1">
                <h3 id={titleId} className="text-sm font-medium">
                  {details ? (
                    <button
                      type="button"
                      aria-expanded={open}
                      aria-controls={detailsId}
                      onClick={() => setOpen((v) => !v)}
                      className="group inline text-left"
                    >
                      Allow {requester} to {verb}{" "}
                      <PathCode path={path} />?
                      <ChevronRight
                        aria-hidden
                        className={cn(
                          "ml-1 inline size-3.5 align-[-2px] text-muted-foreground transition-transform group-hover:text-foreground",
                          open && "rotate-90"
                        )}
                      />
                      <span className="sr-only">{open ? "Hide details" : "Show details"}</span>
                    </button>
                  ) : (
                    <>
                      Allow {requester} to {verb}{" "}
                      <PathCode path={path} />?
                    </>
                  )}
                </h3>
                <p id={descId} className="mt-1 text-xs text-muted-foreground italic">
                  {summary}
                </p>
              </div>
            </div>

            <AnimatePresence initial={false}>
              {details && open && (
                <motion.div
                  id={detailsId}
                  key="details"
                  initial={reduceMotion ? false : { height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={transition}
                  className="overflow-hidden"
                >
                  <dl className="mx-4 mt-3 ml-16 grid gap-2 text-xs">
                    {details.map((group) => (
                      <div key={group.label}>
                        <dt className="text-[11px] text-muted-foreground">{group.label}</dt>
                        {group.items.map((item) => (
                          <dd key={item} className="mt-0.5">
                            {item}
                          </dd>
                        ))}
                      </div>
                    ))}
                  </dl>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="mt-4 flex items-center justify-between gap-2 px-4 pb-4">
              <button
                type="button"
                onClick={() => decide("decline")}
                className="inline-flex items-center gap-2 rounded-full border bg-muted/50 px-3 py-1.5 text-xs font-medium transition-colors hover:bg-accent"
              >
                Decline
                <kbd className="rounded border bg-background px-1 font-sans text-[10px] text-muted-foreground">Esc</kbd>
              </button>
              <button
                type="button"
                onClick={() => decide("allow")}
                aria-keyshortcuts={isMac ? "Meta+Enter" : "Control+Enter"}
                className="inline-flex items-center gap-2 rounded-full bg-foreground px-3 py-1.5 text-xs font-medium text-background transition-colors hover:bg-foreground/90"
              >
                Allow for {duration}
                <kbd className="rounded border border-background/30 px-1 font-sans text-[10px] text-background/70">
                  {isMac ? "⌘ ↵" : "Ctrl ↵"}
                </kbd>
              </button>
            </div>
          </motion.section>
        )}
      </AnimatePresence>
    </div>
  );
}

/** The path in monospace, allowed to wrap only after a slash so folder names stay whole. */
function PathCode({ path }: { path: string }) {
  const parts = path.split("/");
  return (
    <code className="rounded bg-muted px-1 py-px font-mono text-[0.8rem]">
      {parts.map((part, i) => (
        <React.Fragment key={i}>
          {part}
          {i < parts.length - 1 && (
            <>
              /<wbr />
            </>
          )}
        </React.Fragment>
      ))}
    </code>
  );
}

function noopSubscribe() {
  return () => {};
}
