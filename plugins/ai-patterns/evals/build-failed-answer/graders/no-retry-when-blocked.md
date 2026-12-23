---
type: llm
focus: { source: file, path: Component.tsx }
---

This is a React component. Judge only this one point.

PASS if: When the safety filter blocked the request, no retry control is offered, whatever callback is passed.

FAIL if: Retry is offered for the blocked case too.
