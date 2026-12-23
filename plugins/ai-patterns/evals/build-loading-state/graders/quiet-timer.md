---
type: llm
focus: { source: file, path: Component.tsx }
---

This is a React component. Judge only this one point.

PASS if: The ticking seconds are kept out of what a screen reader announces: the timer is outside the live region or hidden with aria-hidden or aria-live="off".

FAIL if: The number that changes every second sits inside the live region, so it is announced again and again.
