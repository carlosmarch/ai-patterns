---
description: Build one component, graded against the rules in the matching spec.
tags: [build]
max_turns: 40
timeout_seconds: 900
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit]
---

Our coding agent can run shell commands such as `npx wrangler deploy`. Before it runs one, people must decide. Build the prompt that appears in the chat. It receives the tool name, a short summary and the exact command, and reports the decision. Some people are tired of being asked about the same command every time.

Write it as one React and TypeScript file, `Component.tsx`, in the current folder. Use React only: no other packages, with any CSS in a `<style>` tag inside the component. The project is empty and has no design system. Don't ask me anything first, and don't create other files.
