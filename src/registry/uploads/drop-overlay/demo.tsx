"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import { FileText, Paperclip, RotateCcw, X } from "lucide-react";

import { DropOverlay } from "./component";

const SIMULATED = "2026-12-08.md";

type Stage = "idle" | "dragging" | "dropped";

export default function DropOverlayDemo() {
  const [stage, setStage] = React.useState<Stage>("idle");
  const [files, setFiles] = React.useState<string[]>([]);
  const [run, setRun] = React.useState(0);

  React.useEffect(() => {
    const timers = [
      window.setTimeout(() => setStage("dragging"), 900),
      window.setTimeout(() => {
        setStage("dropped");
        setFiles([SIMULATED]);
      }, 2900),
    ];
    return () => timers.forEach(window.clearTimeout);
  }, [run]);

  return (
    <div className="flex w-full max-w-md flex-col items-center gap-4">
      <DropOverlay
        active={stage === "dragging" ? true : undefined}
        hint="Markdown, PDF, images or code · up to 30 MB each"
        onDropFiles={(dropped) => {
          setStage("dropped");
          setFiles((prev) => [...prev, ...dropped.map((f) => f.name)]);
        }}
        className="w-full overflow-hidden rounded-2xl border bg-card text-sm"
      >
        <div className="flex flex-col gap-3 p-4">
          <p className="text-xs font-medium text-muted-foreground">Catalogue review</p>
          <p className="ml-auto max-w-[85%] rounded-2xl bg-muted px-3 py-2">
            Which of this week&rsquo;s scout findings aren&rsquo;t in the registry yet?
          </p>
          <p className="max-w-[90%] text-foreground/90">
            Drop in the latest <code className="text-xs">research/scout/</code> report and I&rsquo;ll check each
            finding against <code className="text-xs">src/registry/index.ts</code>.
          </p>

          <div className="mt-2 flex flex-col gap-2 rounded-xl border bg-background p-2">
            <AnimatePresence initial={false}>
              {files.length > 0 && (
                <motion.ul
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="flex flex-wrap gap-1.5"
                >
                  {files.map((name, i) => (
                    <motion.li
                      key={`${name}-${i}`}
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="flex items-center gap-1.5 rounded-lg border bg-card py-1 pl-2 pr-1 text-xs"
                    >
                      <FileText className="size-3.5 text-muted-foreground" aria-hidden />
                      <span className="max-w-40 truncate">{name}</span>
                      <button
                        type="button"
                        aria-label={`Remove ${name}`}
                        onClick={() => setFiles((prev) => prev.filter((_, j) => j !== i))}
                        className="rounded p-0.5 text-muted-foreground hover:text-foreground"
                      >
                        <X className="size-3" aria-hidden />
                      </button>
                    </motion.li>
                  ))}
                </motion.ul>
              )}
            </AnimatePresence>
            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="Attach files"
                className="rounded-md p-1 text-muted-foreground transition-colors hover:text-foreground"
              >
                <Paperclip className="size-4" aria-hidden />
              </button>
              <span className="text-muted-foreground">Reply…</span>
            </div>
          </div>
        </div>

        {/* The simulated file being dragged in from outside the window. */}
        <AnimatePresence>
          {stage === "dragging" && (
            <motion.div
              key="ghost"
              aria-hidden
              initial={{ x: 160, y: -40, opacity: 0, rotate: 8 }}
              animate={{ x: 96, y: -6, opacity: 1, rotate: -4 }}
              exit={{ scale: 0.6, opacity: 0, transition: { duration: 0.2 } }}
              transition={{ duration: 1.1, ease: "easeOut" }}
              className="pointer-events-none absolute left-1/2 top-1/4 z-30 flex flex-col items-center gap-1"
            >
              <span className="flex h-12 w-10 flex-col gap-1 rounded-md border bg-card p-1.5">
                <span className="h-0.5 w-full rounded bg-muted-foreground/40" />
                <span className="h-0.5 w-3/4 rounded bg-muted-foreground/30" />
                <span className="h-0.5 w-full rounded bg-muted-foreground/30" />
                <span className="h-0.5 w-1/2 rounded bg-muted-foreground/30" />
              </span>
              <span className="rounded-md bg-sky-600 px-1.5 py-0.5 text-[10px] font-medium text-white">
                {SIMULATED}
              </span>
            </motion.div>
          )}
        </AnimatePresence>
      </DropOverlay>

      <button
        type="button"
        onClick={() => {
          setStage("idle");
          setFiles([]);
          setRun((r) => r + 1);
        }}
        className="mx-auto flex items-center gap-1.5 text-xs text-muted-foreground transition-colors hover:text-foreground"
      >
        <RotateCcw className="size-3" />
        Replay
      </button>
    </div>
  );
}
