---
type: llm
focus: { source: file, path: Component.tsx }
---

This is a React component. Judge only this one point.

PASS if: It renders inline in the conversation.

FAIL if: It is a modal: an overlay, a dialog with aria-modal, or fixed positioning that covers the page.
