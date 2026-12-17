"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Check, Eye, EyeOff, KeyRound, X } from "lucide-react";

import { cn } from "@/lib/utils";

export type SecretRequestOutcome = "saved" | "declined";

export interface SecretRequestProps {
  /** Who is asking, e.g. "Claude". */
  requester: string;
  /** The exact host the secret is for, e.g. "api.anthropic.com". The secret is only ever sent there. */
  host: string;
  /** The agent's own sentence on which step needs it, e.g. "`npm run scout` calls the Claude API." */
  reason?: string;
  /** Where the secret is stored and who else can use it — written by the product, not the agent. */
  storage: string;
  /** Label for the secret field, e.g. "API key". */
  fieldLabel?: string;
  /** Prefilled, editable name for the saved secret, e.g. "Anthropic API key". */
  defaultName?: string;
  /**
   * Receives the value. Wire it to your secret store, never to the agent:
   * the agent only learns the outcome through `onOutcome`.
   */
  onSave?: (secret: { name: string; value: string; host: string }) => void;
  onOutcome?: (outcome: SecretRequestOutcome) => void;
  className?: string;
}

type Step = "ask" | "form" | SecretRequestOutcome;

export function SecretRequest({
  requester,
  host,
  reason,
  storage,
  fieldLabel = "Secret",
  defaultName = "",
  onSave,
  onOutcome,
  className,
}: SecretRequestProps) {
  const [step, setStep] = React.useState<Step>("ask");
  const [name, setName] = React.useState(defaultName);
  const [value, setValue] = React.useState("");
  const [reveal, setReveal] = React.useState(false);
  const reduceMotion = useReducedMotion();
  const titleId = React.useId();
  const nameId = React.useId();
  const valueId = React.useId();
  const hintId = React.useId();

  const transition = reduceMotion ? { duration: 0 } : { duration: 0.22, ease: [0.22, 1, 0.36, 1] as const };

  function finish(outcome: SecretRequestOutcome) {
    if (outcome === "saved") onSave?.({ name: name.trim() || host, value, host });
    // Drop the value from memory as soon as it has been handed over.
    setValue("");
    setStep(outcome);
    onOutcome?.(outcome);
  }

  const resolved = step === "saved" || step === "declined";

  return (
    <div className={cn("w-full", className)}>
      <AnimatePresence mode="wait" initial={false}>
        {resolved ? (
          <motion.div
            key="resolved"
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
                step === "declined"
                  ? "bg-muted text-muted-foreground"
                  : "bg-emerald-100 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400"
              )}
            >
              {step === "declined" ? <X className="size-4" /> : <Check className="size-4" />}
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-medium">
                {step === "declined" ? "No secret added" : `${name.trim() || "Secret"} saved`} ·{" "}
                <span className="font-mono">{host}</span>
              </p>
              <p className="truncate text-[11px] text-muted-foreground">
                {step === "declined"
                  ? `${requester} continues without it`
                  : `Only sent to ${host}. ${requester} never sees the value.`}
              </p>
            </div>
          </motion.div>
        ) : (
          <motion.section
            key="pending"
            role="alertdialog"
            aria-labelledby={titleId}
            initial={reduceMotion ? false : { opacity: 0, y: 8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            transition={transition}
            className="overflow-hidden rounded-2xl border bg-card"
          >
            <header className="flex items-start gap-3 px-5 pt-5">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted text-foreground">
                <KeyRound className="size-4.5" />
              </span>
              <div className="min-w-0 flex-1 pt-0.5">
                <h3 id={titleId} className="text-sm font-semibold">
                  {requester} needs a secret for <span className="font-mono">{host}</span>
                </h3>
                <p className="mt-1 text-xs text-muted-foreground">{storage}</p>
              </div>
            </header>

            {reason && (
              <figure className="mx-5 mt-3 rounded-lg bg-muted px-3.5 py-2.5">
                <figcaption className="text-[11px] text-muted-foreground">{requester}&rsquo;s reason</figcaption>
                <blockquote className="mt-0.5 text-sm">{reason}</blockquote>
              </figure>
            )}

            <AnimatePresence initial={false}>
              {step === "form" && (
                <motion.form
                  key="form"
                  initial={reduceMotion ? false : { height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={transition}
                  className="overflow-hidden"
                  autoComplete="off"
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (value) finish("saved");
                  }}
                  id={`${titleId}-form`}
                >
                  <div className="mx-5 mt-4 grid gap-3">
                    <div className="grid gap-1">
                      <label htmlFor={nameId} className="text-xs font-medium">
                        Name
                      </label>
                      <input
                        id={nameId}
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="rounded-lg border bg-background px-3 py-1.5 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      />
                    </div>
                    <div className="grid gap-1">
                      <label htmlFor={valueId} className="text-xs font-medium">
                        {fieldLabel}
                      </label>
                      <div className="flex items-center rounded-lg border bg-background focus-within:ring-2 focus-within:ring-ring">
                        <input
                          id={valueId}
                          type={reveal ? "text" : "password"}
                          value={value}
                          onChange={(e) => setValue(e.target.value)}
                          autoFocus
                          spellCheck={false}
                          autoComplete="new-password"
                          aria-describedby={hintId}
                          className="min-w-0 flex-1 bg-transparent px-3 py-1.5 font-mono text-sm outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => setReveal((v) => !v)}
                          aria-label={reveal ? "Hide secret" : "Show secret"}
                          aria-pressed={reveal}
                          className="px-2.5 text-muted-foreground transition-colors hover:text-foreground"
                        >
                          {reveal ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                        </button>
                      </div>
                      <p id={hintId} className="text-[11px] text-muted-foreground">
                        Added to requests to <span className="font-mono">{host}</span> only. {requester} never sees it.
                      </p>
                    </div>
                  </div>
                </motion.form>
              )}
            </AnimatePresence>

            <footer className="mt-4 flex items-center justify-between gap-2 border-t bg-muted/40 px-5 py-3">
              <button
                type="button"
                onClick={() => (step === "form" ? setStep("ask") : finish("declined"))}
                className="rounded-full border bg-background px-3.5 py-1.5 text-xs font-medium transition-colors hover:bg-accent"
              >
                {step === "form" ? "Back" : "Not now"}
              </button>
              {step === "form" ? (
                <button
                  type="submit"
                  form={`${titleId}-form`}
                  disabled={!value}
                  className="rounded-full bg-foreground px-4 py-1.5 text-xs font-medium text-background transition-colors hover:bg-foreground/90 disabled:opacity-40"
                >
                  Save secret
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setStep("form")}
                  className="rounded-full bg-foreground px-4 py-1.5 text-xs font-medium text-background transition-colors hover:bg-foreground/90"
                >
                  Enter secret
                </button>
              )}
            </footer>
          </motion.section>
        )}
      </AnimatePresence>
    </div>
  );
}
