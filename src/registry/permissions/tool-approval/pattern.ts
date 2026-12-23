export const pattern = `# Tool Approval

## Summary
A pending permission prompt shown before an agent executes a tool call it doesn't already have standing approval for: the tool's name, a plain-language summary of what it's about to do, the literal call (command, path, args) it will run, and three ways to respond — deny it, allow it once, or always allow it going forward. Once answered, it collapses into a compact resolved row so the transcript keeps moving.

## When to use
- Before any tool call whose effect is irreversible, external, or otherwise outside the trust the agent already has (running a shell command, calling a paid API, writing outside the project, sending a message on the user's behalf).
- Inline in an agent transcript or chat UI, at the point the call would happen — not as an app-blocking modal, since the user usually wants the surrounding conversation still visible while deciding.

## When not to use
- For actions the user already granted standing permission for — show them running, not asking again. Re-prompting after "always allow" erodes trust in the setting.
- For read-only, side-effect-free calls (e.g. re-reading a file already in context) where the friction outweighs the risk — gate only what actually needs gating.
- As a generic confirm dialog for non-tool actions (e.g. "delete this message?"). Use a plain confirmation pattern instead; this one is specifically a pending tool call with a scope decision attached.

## Anatomy
- Icon: a small tinted box identifying the tool (terminal, globe, file, etc.).
- Title + summary: the tool's name and a one-line plain-language description of the action.
- Detail block: the literal call being made (a shell command, a URL, a file path) in monospace, so the user can verify exactly what will run rather than trusting the summary alone.
- Arguments list (for structured tools, such as MCP tools): the call's input as name/value rows under a caption that says who sent it ("What Claude sent"). Names are muted and values monospace; a nested list (the files in a \`publish_files\` call, each with its \`as\` and \`path\`) is an indented group with a disclosure chevron.
- Action row: Deny, Always allow (with a scope picker), and Allow — deny nearest the reading start, the two affirmative actions grouped on the trailing side.
- Resolved state: once answered, the whole card collapses to a single row — a status icon and a short label ("Allowed", "Always allowed for this project", "Denied") — replacing the action row entirely.

## Behavior
- "Always allow" is a split control: clicking the label applies a default scope immediately; the attached chevron opens a short menu of narrower/wider scopes (e.g. "this command", "this project", "always") so precision doesn't cost extra clicks in the common case.
- A decision is terminal for this prompt — there's no separate confirm step after clicking one of the three actions, and none of the actions stay interactive once a decision is recorded.
- Deny doesn't carry a scope; it always applies to just this one call. Permanently blocking a tool belongs in settings, not this prompt.
- The detail block shows the actual call verbatim (real command, real path), never a paraphrase — this is the one place the user gets to verify before it runs.
- The arguments list shows every argument the tool will receive, in the order sent, with the agent's values untouched. Nested groups start open; the reader may collapse one (it then shows a count), but nothing is hidden by default — a long list scrolls rather than truncating.

## Content guidelines
- Tool names are short and literal ("Bash", "Web Search"), not a marketing name for the underlying feature.
- The summary states the action, not the agent's justification for it ("Run a shell command", not "I need to check if the tests pass").
- Argument names are the tool's own keys (\`base_version\`, \`path\`), not friendlier labels: the person is checking what the tool will receive.
- Scope labels in the always-allow menu name what they cover concretely ("this project", "this command"), never vague terms like "sometimes".

## Accessibility
- The three (or more, with scope options) actions must be real, focusable buttons — a keyboard-only user needs to reach Deny as easily as Allow.
- The always-allow menu follows the standard disclosure pattern: \`aria-haspopup\`/\`aria-expanded\` on the trigger, and closes on Escape or an outside click.
- The arguments list is a description list (\`dl\`/\`dt\`/\`dd\`); each group's chevron is a button with \`aria-expanded\` and \`aria-controls\`.
- Don't rely on color alone to distinguish Allow from Deny — the label text already carries the meaning, so keep it even under custom theming.

## Checklist
- The exact call (command, path or arguments) is shown in monospace, never only a paraphrase.
- Deny, allow once and always allow are separate, real buttons.
- Always allow says what it covers ("this command", "this project") and offers more than one scope.
- One click decides: no second confirm step.
- Once decided, the buttons go and one line states the outcome.
- It sits inline in the conversation, not in a modal.
- The scope menu sets \`aria-expanded\` and closes on Escape.
- Allow and Deny differ by their words, not only by color.

## Related patterns
- **Diff Summary Card** — Use it instead after the fact, to summarize calls that already ran.
- **Human in the Loop Question** — Use it instead when the agent needs an open choice rather than a yes or no on one call.
- **Connector Panel** — Use it as well so people can grant standing permissions and see fewer prompts.
- **Access Request** — Use it instead when the agent asks for a change that outlives this call, such as a wider network or a saved setting.
- **Folder Access** — Use it instead when the agent asks to read a folder on the person's device for the rest of the session.
`;
