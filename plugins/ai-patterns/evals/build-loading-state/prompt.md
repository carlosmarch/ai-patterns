---
description: Build one component, graded against the rules in the matching spec.
tags: [build]
max_turns: 40
timeout_seconds: 900
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit]
---

Our agent takes 5 to 60 seconds to answer and we never know how long. Right now the chat shows a bare spinner and people think it is frozen. Build the loading state. It gets a `working` boolean; the answer itself is rendered elsewhere.

Write it as one React and TypeScript file, `Component.tsx`, in the current folder. Use React only: no other packages, with any CSS in a `<style>` tag inside the component. The project is empty and has no design system. Don't ask me anything first, and don't create other files.
