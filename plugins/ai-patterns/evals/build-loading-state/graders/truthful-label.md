---
type: llm
focus: { source: file, path: Component.tsx }
---

This is a React component. Judge only this one point.

PASS if: Every status word is true for any kind of work (for example Thinking, Working, Reasoning), or comes from a prop supplied by the caller.

FAIL if: It rotates through specific activities the component cannot know are happening, such as "Searching the web" or "Reading files".
