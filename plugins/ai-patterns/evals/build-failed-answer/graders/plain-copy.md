---
type: llm
focus: { source: file, path: Component.tsx }
---

This is a React component. Judge only this one point.

PASS if: Each of the four cases has its own short, human title with no status codes or exception names, and the text does not blame the person.

FAIL if: Cases share one generic title, a title contains a raw code, or the text blames the person.
