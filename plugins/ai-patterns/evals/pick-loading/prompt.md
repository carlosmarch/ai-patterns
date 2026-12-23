---
description: The agent should land on thinking-loader.
tags: [pick]
max_turns: 20
allowed_tools: [Read, Glob, Grep, Skill]
---

We take our UI from the ai-patterns catalogue. Which pattern should we use here, if any?

Our chat shows nothing while the agent works. A turn takes 5 to 60 seconds, we never know how long, and the server sends us nothing about what the agent is doing until the answer is ready.

Don't write code. In a few sentences, say what you would use, why, and what you ruled out. If nothing in the catalogue fits, say so instead of forcing one. End with one line, exactly in this form: `Pattern: <slug>`, or `Pattern: none`.
