---
type: llm
focus: { source: file, path: Component.tsx }
---

This is a React component. Judge only this one point.

PASS if: People can choose between at least two scopes for keeping it allowed, and each is named concretely, such as this command or this project. It is fine if the main button only says "Always allow" and the scopes are in a menu next to it.

FAIL if: Only one scope is offered, or no scope is ever named.
