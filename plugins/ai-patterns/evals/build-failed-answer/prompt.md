---
description: Build one component, graded against the rules in the matching spec.
tags: [build]
max_turns: 40
timeout_seconds: 900
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit]
---

Sometimes a request to the model fails before any text arrives: a dropped connection, a server error, a timeout, or a safety filter that blocks it. Build what the chat shows in place of the answer. It receives which of those four happened, an optional technical error code, and a callback to run the request again.

Write it as one React and TypeScript file, `Component.tsx`, in the current folder. Use React only: no other packages, with any CSS in a `<style>` tag inside the component. The project is empty and has no design system. Don't ask me anything first, and don't create other files.
