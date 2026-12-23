---
type: llm
focus: { source: file, path: Component.tsx }
---

This is a React component. Judge only this one point.

PASS if: After a decision the buttons are gone and a short line states the outcome, such as Allowed or Denied.

FAIL if: The buttons stay on screen, or the whole prompt vanishes without saying what was decided.
