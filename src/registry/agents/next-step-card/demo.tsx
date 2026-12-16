"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";

import { NextStepCard, type NextStepAction } from "./component";

interface Turn {
  id: number;
  from: "agent" | "you";
  text: string;
}

const START: Turn[] = [
  {
    id: 0,
    from: "agent",
    text: "Added Drop Overlay to src/registry/uploads/ and ran npm run skill:build. The plugin version is bumped to 0.57.0.",
  },
];

const ACTIONS: NextStepAction[] = [
  { id: "pr", label: "Open PR" },
  { id: "later", label: "Not yet" },
];

const REPLIES: Record<string, string> = {
  pr: "Opening the PR. The preview build will be up once the Workers Builds check passes.",
  later: "Leaving it on the branch. Say the word when you want the PR.",
};

export default function NextStepCardDemo() {
  const [turns, setTurns] = React.useState<Turn[]>(START);
  const [round, setRound] = React.useState(0);
  const [open, setOpen] = React.useState(true);
  const timers = React.useRef<number[]>([]);

  React.useEffect(() => () => timers.current.forEach(window.clearTimeout), []);

  const later = (fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms));
  };

  const reset = () => {
    setTurns(START);
    setRound((r) => r + 1);
    setOpen(true);
  };

  const answer = (you: string, agent: string) => {
    setOpen(false);
    setTurns((t) => [...t, { id: Date.now(), from: "you", text: you }]);
    later(() => setTurns((t) => [...t, { id: Date.now() + 1, from: "agent", text: agent }]), 700);
    later(reset, 4200);
  };

  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <div className="flex min-h-28 flex-col justify-end gap-2">
        <AnimatePresence initial={false}>
          {turns.map((t) => (
            <motion.p
              key={t.id}
              layout
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              className={
                t.from === "you"
                  ? "max-w-[85%] self-end rounded-2xl border bg-muted px-3 py-1.5 text-sm"
                  : "max-w-[90%] text-sm"
              }
            >
              {t.text}
            </motion.p>
          ))}
        </AnimatePresence>
      </div>

      <div className="min-h-44">
        <AnimatePresence mode="wait">
          {open && (
            <NextStepCard
              key={round}
              recap="Drop Overlay is registered and the skill docs are regenerated. The work is pushed to the branch, but no pull request is open yet."
              question="Should I open a pull request and share the preview build?"
              actions={ACTIONS}
              blocked
              onAction={(a) => answer(a.label, REPLIES[a.id])}
              onDismiss={() => {
                setOpen(false);
                later(reset, 2500);
              }}
            />
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
