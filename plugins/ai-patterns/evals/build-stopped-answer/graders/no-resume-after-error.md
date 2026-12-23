---
type: llm
focus: { source: file, path: Component.tsx }
---

This is a React component. Judge only this one point.

PASS if: Resume (or Continue) is offered after a stop or an output limit, but not when the stream broke with an error. Starting over is offered in all three.

FAIL if: Resume is offered in the error case, or starting over is missing in any case.
