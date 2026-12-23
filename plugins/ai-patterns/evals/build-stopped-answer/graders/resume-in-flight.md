---
type: llm
focus: { source: file, path: Component.tsx }
---

This is a React component. Judge only this one point.

PASS if: Pressing resume disables it straight away and shows that it is continuing.

FAIL if: Resume can be pressed again while it is running, or nothing changes.
