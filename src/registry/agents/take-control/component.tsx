"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ChevronLeft, ChevronRight, Lock, RotateCw } from "lucide-react";

import { cn } from "@/lib/utils";

export type Controller = "agent" | "user";

export interface TakeControlProps {
  /** Who drives the page now. Control it, or let the component keep it with `defaultController`. */
  controller?: Controller;
  defaultController?: Controller;
  onControllerChange?: (next: Controller) => void;
  /** Shown in the address bar, without the scheme: "claude-…-ai-patterns.carlosmarchinfo.workers.dev/patterns". */
  url: string;
  /** Who the agent is in the copy: "Agent", "Claude". */
  agentName?: string;
  /** What the agent is doing right now, one short line: "Opening the Code tab". Shown only while it drives. */
  status?: React.ReactNode;
  /**
   * A CSS selector inside the page for the agent's cursor to move to, e.g. `[data-target="code-tab"]`.
   * Change it to move the cursor; it pulses once on arrival, as a click.
   */
  cursorTarget?: string;
  /** What the agent can still see while the person drives. Defaults to "{agentName} can see what you type." */
  disclosure?: React.ReactNode;
  /** Where "Learn more" in the disclosure goes. Leave it out to hide the link. */
  learnMoreHref?: string;
  /** The page itself. It can't be clicked or typed in while the agent drives. */
  children: React.ReactNode;
  className?: string;
}

const spring = { type: "spring", stiffness: 420, damping: 36 } as const;
const cursorSpring = { type: "spring", stiffness: 140, damping: 22, mass: 0.9 } as const;

export function TakeControl({
  controller: controlled,
  defaultController = "agent",
  onControllerChange,
  url,
  agentName = "Agent",
  status,
  cursorTarget,
  disclosure,
  learnMoreHref,
  children,
  className,
}: TakeControlProps) {
  const reduce = useReducedMotion();
  const [own, setOwn] = React.useState<Controller>(defaultController);
  const controller = controlled ?? own;
  const agentDrives = controller === "agent";

  const set = (next: Controller) => {
    if (controlled === undefined) setOwn(next);
    onControllerChange?.(next);
  };

  // The agent's cursor: measured from the target element, relative to the viewport.
  const viewport = React.useRef<HTMLDivElement>(null);
  const [cursor, setCursor] = React.useState<{ x: number; y: number } | null>(null);
  const [clicks, setClicks] = React.useState(0);

  React.useLayoutEffect(() => {
    const root = viewport.current;
    if (!root || !cursorTarget) return;
    const measure = () => {
      const el = root.querySelector(cursorTarget);
      if (!el) return;
      const a = root.getBoundingClientRect();
      const b = el.getBoundingClientRect();
      setCursor({ x: b.left - a.left + b.width * 0.55, y: b.top - a.top + b.height * 0.6 });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(root);
    return () => ro.disconnect();
  }, [cursorTarget]);

  return (
    <div className={cn("flex w-full flex-col gap-3", className)}>
      {/* Browser chrome */}
      <div className="flex items-center gap-1.5">
        <div className="flex items-center" aria-label="Page navigation" role="group">
          {[
            { label: "Back", Icon: ChevronLeft },
            { label: "Forward", Icon: ChevronRight },
            { label: "Reload", Icon: RotateCw },
          ].map(({ label, Icon }) => (
            <button
              key={label}
              type="button"
              aria-label={label}
              disabled={agentDrives}
              className="grid size-8 place-items-center rounded-md text-foreground transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:text-muted-foreground/50 disabled:hover:bg-transparent"
            >
              <Icon className="size-4" />
            </button>
          ))}
        </div>
        <div className="flex h-8 min-w-0 flex-1 items-center gap-1.5 rounded-full border bg-background px-3 text-xs">
          <Lock aria-hidden className="size-3 shrink-0 text-muted-foreground" />
          <span className="truncate">{url}</span>
        </div>
      </div>

      {/* The page */}
      <div
        className={cn(
          "relative overflow-hidden rounded-xl border bg-background transition-colors duration-300",
          !agentDrives && "border-foreground/60"
        )}
      >
        <div ref={viewport} inert={agentDrives} className="relative">
          {children}
        </div>

        {/* While the agent drives: a still layer that catches clicks, its cursor and what it's doing */}
        <AnimatePresence>
          {agentDrives && (
            <motion.div
              key="agent"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="absolute inset-0 cursor-not-allowed"
              aria-hidden
            >
              {cursor && (
                <motion.div
                  className="absolute left-0 top-0"
                  initial={false}
                  animate={{ x: cursor.x, y: cursor.y }}
                  transition={reduce ? { duration: 0 } : cursorSpring}
                  onAnimationComplete={() => setClicks((c) => c + 1)}
                >
                  {!reduce && (
                    <motion.span
                      key={clicks}
                      className="absolute -left-3 -top-3 size-6 rounded-full border border-foreground"
                      initial={{ scale: 0.3, opacity: 0.7 }}
                      animate={{ scale: 1.3, opacity: 0 }}
                      transition={{ duration: 0.5, ease: "easeOut" }}
                    />
                  )}
                  <svg width="16" height="18" viewBox="0 0 16 18" className="-translate-x-px -translate-y-px">
                    <path
                      d="M1 1l13 6.6-5.6 1.6L5.6 15z"
                      className="fill-foreground stroke-background"
                      strokeWidth={1.25}
                      strokeLinejoin="round"
                    />
                  </svg>
                </motion.div>
              )}

              {status && (
                <div className="absolute inset-x-0 bottom-3 flex justify-center px-3">
                  <AnimatePresence mode="popLayout" initial={false}>
                    <motion.p
                      key={typeof status === "string" ? status : undefined}
                      initial={reduce ? { opacity: 0 } : { opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={reduce ? { opacity: 0 } : { opacity: 0, y: -6 }}
                      transition={spring}
                      className="flex max-w-full items-center gap-2 truncate rounded-full border bg-card px-3 py-1 text-xs text-muted-foreground"
                    >
                      <span className="relative flex size-1.5 shrink-0">
                        {!reduce && (
                          <span className="absolute inset-0 animate-ping rounded-full bg-foreground/40" />
                        )}
                        <span className="relative size-1.5 rounded-full bg-foreground" />
                      </span>
                      <span className="truncate">{status}</span>
                    </motion.p>
                  </AnimatePresence>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* What the agent still sees, only while the person drives */}
      <AnimatePresence initial={false}>
        {!agentDrives && (
          <motion.p
            key="disclosure"
            initial={reduce ? { opacity: 0 } : { opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, height: 0 }}
            transition={spring}
            className="overflow-hidden text-center text-xs text-muted-foreground"
          >
            {disclosure ?? `${agentName} can see what you type.`}
            {learnMoreHref && (
              <>
                {" "}
                <a href={learnMoreHref} className="underline underline-offset-2 hover:text-foreground">
                  Learn more
                </a>
              </>
            )}
          </motion.p>
        )}
      </AnimatePresence>

      <motion.button
        type="button"
        onClick={() => set(agentDrives ? "user" : "agent")}
        whileTap={reduce ? undefined : { scale: 0.98 }}
        className="relative h-11 w-full overflow-hidden rounded-full bg-foreground text-sm font-medium text-background transition-colors hover:bg-foreground/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
      >
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={controller}
            className="block"
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: -14 }}
            transition={spring}
          >
            {agentDrives ? "Take control" : "Give back control"}
          </motion.span>
        </AnimatePresence>
      </motion.button>

      <p role="status" className="sr-only">
        {agentDrives ? `${agentName} is controlling the page.` : "You have control of the page."}
      </p>
    </div>
  );
}
