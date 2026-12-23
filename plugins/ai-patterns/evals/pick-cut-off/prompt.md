---
description: The agent should land on partial-response.
tags: [pick]
max_turns: 20
allowed_tools: [Read, Glob, Grep, Skill]
---

We take our UI from the ai-patterns catalogue. Which pattern should we use here, if any?

People press Stop halfway through an answer. We keep the text that arrived, but nothing says it is unfinished or lets them pick up from there.

Don't write code. In a few sentences, say what you would use, why, and what you ruled out. If nothing in the catalogue fits, say so instead of forcing one. End with one line, exactly in this form: `Pattern: <slug>`, or `Pattern: none`.
