---
description: The agent should land on secret-request.
tags: [pick]
max_turns: 20
allowed_tools: [Read, Glob, Grep, Skill]
---

We take our UI from the ai-patterns catalogue. Which pattern should we use here, if any?

The research scout stops because there is no ANTHROPIC_API_KEY. The person has to hand over the key without the agent ever seeing it.

Don't write code. In a few sentences, say what you would use, why, and what you ruled out. If nothing in the catalogue fits, say so instead of forcing one. End with one line, exactly in this form: `Pattern: <slug>`, or `Pattern: none`.
