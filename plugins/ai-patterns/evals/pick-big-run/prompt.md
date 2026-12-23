---
description: The agent should land on plan-review.
tags: [pick]
max_turns: 20
allowed_tools: [Read, Glob, Grep, Skill]
---

We take our UI from the ai-patterns catalogue. Which pattern should we use here, if any?

Our agent migrates every entry in a component registry, which takes an hour and is hard to undo. People want to correct what it intends to do before it starts.

Don't write code. In a few sentences, say what you would use, why, and what you ruled out. If nothing in the catalogue fits, say so instead of forcing one. End with one line, exactly in this form: `Pattern: <slug>`, or `Pattern: none`.
