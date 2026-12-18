"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

import { cn } from "@/lib/utils";

export interface ReceiptAction {
  id: string;
  /** 1–3 words that make sense on their own: "Add to registry", "Open report", "Not a fit". */
  label: string;
}

/** An input or a decision, drawn as a card. */
export interface ReceiptCardStep {
  kind: "card";
  id: string;
  /** Small muted line naming the step: "Scout finding", "Claude reads it, in seconds". */
  label: string;
  /** The item or the verdict, in full-strength text: "High fit · Composer pattern". */
  title: React.ReactNode;
  /** One line of evidence or the reason for the verdict. */
  detail?: React.ReactNode;
  /** 1–3: draws a small signal meter before the title (how strong the verdict is). */
  level?: 1 | 2 | 3;
  /** Shown while the step runs ("Reading the finding…"), then replaced by the title and detail. */
  working?: string;
}

/** A rule the item passed (or stopped at), drawn as a check on the rail. */
export interface ReceiptCheckStep {
  kind: "check";
  id: string;
  /** The rule and its result in plain words, with its consequence: "A good fit, so it goes to the PR". */
  label: string;
  /** "stop" ends the run here: the rail stops and later steps aren't shown. */
  result?: "pass" | "stop";
}

/** What the automation actually sent, with the person's next move. Always last. */
export interface ReceiptDeliveryStep {
  kind: "delivery";
  id: string;
  /** Who sent it: the automation's name. */
  from: string;
  /** A mark for the sender. Defaults to its first letter. */
  mark?: React.ReactNode;
  /** "now", "2 min ago". */
  time?: string;
  /** The message as it was sent, one sentence. */
  message: React.ReactNode;
  /** The facts the routing used: "High fit · agents · job: trust". */
  detail?: React.ReactNode;
  /** Up to three; the first is the expected move and is filled. */
  actions?: ReceiptAction[];
}

export type ReceiptStep = ReceiptCardStep | ReceiptCheckStep | ReceiptDeliveryStep;

export interface AutomationReceiptProps {
  /** The run, top to bottom: usually input card, check, verdict card, check, delivery. */
  steps: ReceiptStep[];
  /** Play the steps in one by one when it mounts (change its \`key\` to replay). Off (or with reduced motion), the whole receipt shows at once. */
  animate?: boolean;
  /** Milliseconds between steps. */
  stepDelay?: number;
  /** How long a card with `working` shows its working line before its verdict. */
  workDelay?: number;
  /** Fired once the last step is on screen. */
  onComplete?: () => void;
  onAction?: (action: ReceiptAction, step: ReceiptDeliveryStep) => void;
  /** Accessible name for the receipt: "How the scout routed this finding". */
  label?: string;
  className?: string;
}

const spring = { type: "spring", stiffness: 420, damping: 34 } as const;
const ease = [0.22, 1, 0.36, 1] as const;

export function AutomationReceipt({
  steps,
  animate = true,
  stepDelay = 850,
  workDelay = 1100,
  onComplete,
  onAction,
  label = "Automation run",
  className,
}: AutomationReceiptProps) {
  const reduce = useReducedMotion();
  const play = animate && !reduce;

  // A stop check ends the run: nothing after it happened.
  const stopAt = steps.findIndex((s) => s.kind === "check" && s.result === "stop");
  const run = stopAt === -1 ? steps : steps.slice(0, stopAt + 1);

  const [shown, setShown] = React.useState(play ? 0 : run.length);
  const [resolved, setResolved] = React.useState<Set<string>>(
    () => new Set(play ? [] : run.map((s) => s.id))
  );
  const [picked, setPicked] = React.useState<string | null>(null);
  const completeRef = React.useRef(onComplete);
  React.useEffect(() => {
    completeRef.current = onComplete;
  });

  // Plays once per mount: give the receipt a new \`key\` to replay it.
  React.useEffect(() => {
    if (!play) {
      completeRef.current?.();
      return;
    }
    const timers: number[] = [];
    let t = 250;
    run.forEach((step, i) => {
      timers.push(window.setTimeout(() => setShown(i + 1), t));
      const works = step.kind === "card" && step.working;
      const settle = t + (works ? workDelay : 0);
      timers.push(
        window.setTimeout(() => setResolved((r) => new Set(r).add(step.id)), settle)
      );
      t = settle + (step.kind === "check" ? stepDelay * 0.7 : stepDelay);
    });
    timers.push(window.setTimeout(() => completeRef.current?.(), t));
    return () => timers.forEach(window.clearTimeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [play]);

  const visible = run.slice(0, shown);
  const latest = visible[visible.length - 1];
  const running = shown < run.length || (latest && !resolved.has(latest.id));

  return (
    <div className={cn("w-full", className)}>
      <ol aria-label={label} aria-busy={running || undefined} className="flex flex-col">
        {visible.map((step, i) => {
          const prev = visible[i - 1];
          const joinsCard = prev && prev.kind !== "check" && step.kind !== "check";
          return (
            <li key={step.id} className="list-none">
              {joinsCard && <Rail play={play} className="h-3" />}
              {step.kind === "check" ? (
                <CheckRow step={step} play={play} />
              ) : step.kind === "card" ? (
                <CardRow step={step} play={play} done={resolved.has(step.id)} />
              ) : (
                <DeliveryRow
                  step={step}
                  play={play}
                  picked={picked}
                  onPick={(a) => {
                    if (picked) return;
                    setPicked(a.id);
                    onAction?.(a, step);
                  }}
                />
              )}
            </li>
          );
        })}
      </ol>
      <p aria-live="polite" className="sr-only">
        {latest && resolved.has(latest.id) ? announce(latest) : ""}
      </p>
    </div>
  );
}

function announce(step: ReceiptStep): string {
  if (step.kind === "check") return step.result === "stop" ? `Stopped: ${step.label}` : step.label;
  if (step.kind === "card") return typeof step.title === "string" ? `${step.label}: ${step.title}` : step.label;
  return typeof step.message === "string" ? `${step.from}: ${step.message}` : `Sent by ${step.from}`;
}

/** The vertical line that joins one step to the next, drawn top-down. */
function Rail({ play, className }: { play: boolean; className?: string }) {
  return (
    <div aria-hidden className={cn("relative", className)}>
      <motion.span
        initial={play ? { scaleY: 0 } : false}
        animate={{ scaleY: 1 }}
        transition={{ duration: 0.25, ease }}
        className="absolute inset-y-0 left-7 w-px origin-top bg-border"
      />
    </div>
  );
}

function CheckRow({ step, play }: { step: ReceiptCheckStep; play: boolean }) {
  const stop = step.result === "stop";
  return (
    <div className="relative flex items-center gap-2.5 py-2.5 pl-[18px]">
      <motion.span
        aria-hidden
        initial={play ? { scaleY: 0 } : false}
        animate={{ scaleY: 1 }}
        transition={{ duration: 0.3, ease }}
        className={cn(
          "absolute left-7 top-0 w-px origin-top bg-border",
          stop ? "h-1/2" : "bottom-0"
        )}
      />
      <motion.span
        initial={play ? { scale: 0.4, opacity: 0 } : false}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ ...spring, delay: play ? 0.18 : 0 }}
        className={cn(
          "relative flex size-5 shrink-0 items-center justify-center rounded-full border bg-card",
          stop && "border-foreground/40"
        )}
      >
        <svg viewBox="0 0 12 12" className="size-3" fill="none" aria-hidden>
          {stop ? (
            <>
              <motion.path
                d="M3.5 3.5l5 5"
                initial={play ? { pathLength: 0 } : false}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.2, delay: play ? 0.32 : 0 }}
                className="stroke-foreground"
                strokeWidth={1.4}
                strokeLinecap="round"
              />
              <motion.path
                d="M8.5 3.5l-5 5"
                initial={play ? { pathLength: 0 } : false}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.2, delay: play ? 0.44 : 0 }}
                className="stroke-foreground"
                strokeWidth={1.4}
                strokeLinecap="round"
              />
            </>
          ) : (
            <motion.path
              d="M3 6.2l2 2L9 4"
              initial={play ? { pathLength: 0 } : false}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.3, ease, delay: play ? 0.32 : 0 }}
              className="stroke-muted-foreground"
              strokeWidth={1.4}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}
        </svg>
      </motion.span>
      <motion.span
        initial={play ? { opacity: 0, x: -4 } : false}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.3, ease, delay: play ? 0.36 : 0 }}
        className={cn("text-sm", stop ? "text-foreground" : "text-muted-foreground")}
      >
        {stop && <span className="sr-only">Stopped: </span>}
        {step.label}
      </motion.span>
    </div>
  );
}

function CardRow({ step, play, done }: { step: ReceiptCardStep; play: boolean; done: boolean }) {
  return (
    <motion.div
      initial={play ? { opacity: 0, y: 8, scale: 0.985 } : false}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={spring}
      className="rounded-xl border bg-card px-4 py-3"
    >
      <p className="text-xs text-muted-foreground">{step.label}</p>
      <AnimatePresence mode="wait" initial={false}>
        {done || !step.working ? (
          <motion.div
            key="done"
            initial={play ? { opacity: 0, y: 3 } : false}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.28, ease }}
          >
            <p className="mt-1.5 flex items-center gap-1.5 text-sm font-medium leading-snug">
              {step.level && <Signal level={step.level} play={play} />}
              <span>{step.title}</span>
            </p>
            {step.detail && (
              <motion.p
                initial={play ? { opacity: 0 } : false}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.3, delay: play ? 0.12 : 0 }}
                className="mt-0.5 text-sm leading-relaxed text-muted-foreground"
              >
                {step.detail}
              </motion.p>
            )}
          </motion.div>
        ) : (
          <motion.p
            key="working"
            exit={{ opacity: 0, y: -3 }}
            transition={{ duration: 0.15 }}
            className="mt-1.5 text-sm"
          >
            <span className="animate-pulse text-muted-foreground">{step.working}</span>
          </motion.p>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

function Signal({ level, play }: { level: 1 | 2 | 3; play: boolean }) {
  return (
    <span aria-hidden className="flex h-3 items-end gap-[2px]">
      {[0.45, 0.72, 1].map((h, i) => (
        <motion.span
          key={i}
          initial={play ? { scaleY: 0 } : false}
          animate={{ scaleY: 1 }}
          transition={{ ...spring, delay: play ? 0.08 + i * 0.08 : 0 }}
          style={{ height: `${h * 100}%` }}
          className={cn(
            "w-[3px] origin-bottom rounded-[1px]",
            i < level ? "bg-foreground" : "bg-muted-foreground/25"
          )}
        />
      ))}
    </span>
  );
}

function DeliveryRow({
  step,
  play,
  picked,
  onPick,
}: {
  step: ReceiptDeliveryStep;
  play: boolean;
  picked: string | null;
  onPick: (action: ReceiptAction) => void;
}) {
  const actions = (step.actions ?? []).slice(0, 3);
  return (
    <motion.div
      initial={play ? { opacity: 0, y: 10, scale: 0.98 } : false}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={spring}
      className="rounded-xl border bg-muted/40 px-4 py-3"
    >
      <p className="flex items-center gap-2 text-sm">
        <span
          aria-hidden
          className="flex size-6 items-center justify-center rounded-md bg-foreground text-[11px] font-semibold text-background"
        >
          {step.mark ?? step.from.slice(0, 1)}
        </span>
        <span className="font-medium">{step.from}</span>
        {step.time && <span className="text-muted-foreground">{step.time}</span>}
      </p>
      <motion.p
        initial={play ? { opacity: 0 } : false}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.3, delay: play ? 0.15 : 0 }}
        className="mt-2.5 text-sm leading-snug"
      >
        {step.message}
      </motion.p>
      {step.detail && (
        <motion.p
          initial={play ? { opacity: 0 } : false}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.3, delay: play ? 0.25 : 0 }}
          className="mt-0.5 text-sm text-muted-foreground"
        >
          {step.detail}
        </motion.p>
      )}
      {actions.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {actions.map((action, i) => {
            const isPicked = picked === action.id;
            return (
              <motion.button
                key={action.id}
                type="button"
                disabled={Boolean(picked) && !isPicked}
                aria-pressed={isPicked || undefined}
                onClick={() => onPick(action)}
                initial={play ? { opacity: 0, y: 4 } : false}
                animate={{ opacity: 1, y: 0 }}
                transition={{ ...spring, delay: play ? 0.35 + i * 0.07 : 0 }}
                whileTap={play ? { scale: 0.97 } : undefined}
                className={cn(
                  "inline-flex h-8 items-center rounded-md px-3 text-sm font-medium transition-[opacity,background-color] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card disabled:opacity-40",
                  i === 0
                    ? "bg-foreground text-background hover:bg-foreground/90"
                    : "border bg-card text-foreground hover:bg-accent"
                )}
              >
                {action.label}
              </motion.button>
            );
          })}
        </div>
      )}
    </motion.div>
  );
}
