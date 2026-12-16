"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { X } from "lucide-react";

import { cn } from "@/lib/utils";

export interface NextStepAction {
  id: string;
  /** 1–3 plain words that make sense without the question: "Open PR", not "Yes". */
  label: string;
}

export interface NextStepCardProps {
  /** Two or three sentences: what is now true, then where it stands — including what isn't done. */
  recap: React.ReactNode;
  /** The one decision that is the user's call. Leave it out and the card shows the recap alone. */
  question?: string;
  /** One or two answers; the first is the agent's pick and gets the shortcut. */
  actions?: NextStepAction[];
  /** The agent is stopped until this is answered. Adds a "Waiting on you" label. */
  blocked?: boolean;
  /** ⌘↵ / Ctrl+↵ picks the first action from anywhere on the page while the card is open. */
  shortcut?: boolean;
  onAction?: (action: NextStepAction) => void;
  /** Close (×): put the card away without answering. */
  onDismiss?: () => void;
  className?: string;
}

const noop = () => () => {};

const spring = { type: "spring", stiffness: 460, damping: 38 } as const;

export function NextStepCard({
  recap,
  question,
  actions = [],
  blocked,
  shortcut = true,
  onAction,
  onDismiss,
  className,
}: NextStepCardProps) {
  const reduce = useReducedMotion();
  const id = React.useId();
  const mac = React.useSyncExternalStore(
    noop,
    () => /Mac|iPhone|iPad/.test(navigator.platform),
    () => true
  );
  const [picked, setPicked] = React.useState<string | null>(null);
  const shown = actions.slice(0, 2);
  const asks = Boolean(question) && shown.length > 0;
  const primary = asks ? shown[0] : undefined;

  const pick = React.useCallback(
    (action: NextStepAction) => {
      if (picked) return;
      setPicked(action.id);
      // Let the pressed state register before the host folds the card away.
      window.setTimeout(() => onAction?.(action), reduce ? 0 : 160);
    },
    [picked, onAction, reduce]
  );

  React.useEffect(() => {
    if (!shortcut || !primary) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.key !== "Enter" || !(e.metaKey || e.ctrlKey)) return;
      e.preventDefault();
      pick(primary);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [shortcut, primary, pick]);

  return (
    <motion.section
      role="region"
      aria-labelledby={asks ? `${id}-q` : undefined}
      aria-label={asks ? undefined : "Summary"}
      initial={reduce ? { opacity: 0 } : { opacity: 0, y: 8, scale: 0.985 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={reduce ? { opacity: 0 } : { opacity: 0, y: 4, scale: 0.985 }}
      transition={spring}
      onKeyDown={(e) => {
        if (e.key === "Escape" && onDismiss) onDismiss();
      }}
      className={cn("w-full rounded-2xl border bg-card px-5 py-4", className)}
    >
      <div className="flex items-start gap-4">
        <div className="min-w-0 flex-1">
          {blocked && asks && (
            <p className="mb-1.5 flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
              <span className="relative flex size-1.5">
                {!reduce && (
                  <span className="absolute inset-0 animate-ping rounded-full bg-foreground/40" />
                )}
                <span className="relative size-1.5 rounded-full bg-foreground" />
              </span>
              Waiting on you
            </p>
          )}
          <p className="text-sm leading-relaxed text-muted-foreground">{recap}</p>
        </div>
        {onDismiss && (
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Dismiss"
            className="-mr-1.5 -mt-0.5 rounded-md p-1 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <X className="size-4" />
          </button>
        )}
      </div>

      <AnimatePresence initial={false}>
        {asks && (
          <motion.div
            initial={reduce ? { opacity: 0 } : { opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, height: 0 }}
            transition={spring}
            className="overflow-hidden"
          >
            <p id={`${id}-q`} className="pt-3 text-sm font-medium leading-snug">
              {question}
            </p>
            <div className="flex flex-wrap items-center gap-2 pt-3">
              {shown.map((action, i) => {
                const first = i === 0;
                const isPicked = picked === action.id;
                return (
                  <motion.button
                    key={action.id}
                    type="button"
                    disabled={Boolean(picked) && !isPicked}
                    aria-keyshortcuts={first && shortcut ? (mac ? "Meta+Enter" : "Control+Enter") : undefined}
                    onClick={() => pick(action)}
                    whileTap={reduce ? undefined : { scale: 0.97 }}
                    animate={isPicked && !reduce ? { scale: [1, 0.96, 1] } : undefined}
                    className={cn(
                      "inline-flex h-9 items-center gap-2 rounded-lg px-3.5 text-sm font-medium transition-[opacity,background-color] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card disabled:opacity-40",
                      first
                        ? "bg-foreground text-background hover:bg-foreground/90"
                        : "bg-muted text-foreground hover:bg-accent"
                    )}
                  >
                    {action.label}
                    {first && shortcut && (
                      <span aria-hidden className="flex gap-0.5">
                        <Key>{mac ? "⌘" : "Ctrl"}</Key>
                        <Key>↵</Key>
                      </span>
                    )}
                  </motion.button>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.section>
  );
}

function Key({ children }: { children: React.ReactNode }) {
  return (
    <kbd className="inline-flex h-5 min-w-5 items-center justify-center rounded border border-background/30 px-1 font-sans text-[11px] text-background/80">
      {children}
    </kbd>
  );
}
