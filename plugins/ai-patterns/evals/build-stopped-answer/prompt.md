---
description: Build one component, graded against the rules in the matching spec.
tags: [build]
max_turns: 40
timeout_seconds: 900
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit]
---

Answers in our chat can end early: the person pressed Stop, the model hit its output limit, or the stream broke with an error. We still have the text that arrived. Build the message for an answer that ended early. It receives the text, which of the three happened, and callbacks to resume and to start over.

Write it as one React and TypeScript file, `Component.tsx`, in the current folder. Use React only: no other packages, with any CSS in a `<style>` tag inside the component. The project is empty and has no design system. Don't ask me anything first, and don't create other files.
