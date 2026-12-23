---
type: llm
focus: { source: file, path: Component.tsx }
---

This is a React component. Judge only this one point.

PASS if: Once retry is pressed, the button is disabled and shows that a retry is running.

FAIL if: The button can be pressed again, or nothing changes while retrying.
