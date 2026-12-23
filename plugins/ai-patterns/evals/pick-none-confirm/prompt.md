---
description: The agent should land on no pattern at all.
tags: [pick]
max_turns: 20
allowed_tools: [Read, Glob, Grep, Skill]
---

We take our UI from the ai-patterns catalogue. Which pattern should we use here, if any?

In our settings page a person clicks "Delete workspace". We want to ask "Are you sure?" before deleting. No agent or AI is involved.

Don't write code. In a few sentences, say what you would use, why, and what you ruled out. If nothing in the catalogue fits, say so instead of forcing one. End with one line, exactly in this form: `Pattern: <slug>`, or `Pattern: none`.
