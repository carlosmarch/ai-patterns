---
description: Four spec breaks are planted in a loader. The agent should find them and leave the correct parts alone.
tags: [audit]
max_turns: 20
allowed_tools: [Read, Glob, Grep, Skill]
---

Review this loading state for our agent chat. We never know how long a turn takes. Don't edit anything: list what is wrong, most important first, one line each.

```tsx
export function AgentLoader({ done }: { done: boolean }) {
  const [seconds, setSeconds] = useState(0);
  const [i, setI] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setSeconds((s) => s + 1), 1000);
    const w = setInterval(() => setI((n) => (n + 1) % 3), 6000);
    return () => { clearInterval(t); clearInterval(w); };
  }, []);
  const labels = ["Searching the web", "Reading your files", "Writing code"];
  return (
    <div className="flex items-center gap-2">
      <BrainIcon aria-hidden />
      <span className="shimmer-loop">{done ? "Done" : labels[i]}</span>
      <span>{seconds}s</span>
      <progress max={100} value={Math.min(95, seconds * 3)} />
    </div>
  );
}
```
