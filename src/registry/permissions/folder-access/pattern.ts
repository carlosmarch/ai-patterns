export const pattern = `# Folder Access

## Summary
A one-line prompt that asks the person to let an agent work in a single folder on their own device, such as \`~/projects/ai-patterns/research/scout\`, for a set time. The title is the whole question, "Allow Claude to read \`<path>\`?". One line under it gives the grant's limit and where data goes: "Claude can't change anything there, and files it uses leave your device." The primary button names how long the grant lasts ("Allow for this session"). Once answered, the prompt shrinks to a row that keeps an "End access" button.

## When to use
- An agent running elsewhere (in the cloud or in another app) needs files that exist only on the person's computer: a local checkout, \`research/scout/\` reports, a design export.
- The grant can be limited to one folder, one kind of access (read or edit) and one span of time, and the product enforces those limits rather than the agent.
- Files will leave the device. The person has to see that before saying yes.

## When not to use
- The files are already uploaded or inside the agent's own workspace. No grant is needed; attach them with **Attachment Chip**.
- A single tool call touches one file once. Use **Tool Approval** for that call.
- The change outlives the session or applies to other sessions and people, such as adding a folder to a shared environment. Use **Access Request**, which shows the before → after and who else it reaches.
- Broad access ("your home folder", "everything"). Ask for the narrowest folder the task needs; if the product can't narrow it, say so instead of showing this light prompt.

## Anatomy
- Folder tile and title: the question with the path in monospace, exactly as the person knows it (\`~\` for home). The access verb ("read" or "edit") is part of the sentence.
- Disclosure chevron (optional): beside the title, it opens the details. It is part of the same button so the whole question is the hit target.
- Limit line: one muted, italic line saying what the agent can't do and what leaves the device.
- Details (behind the chevron): short lists headed "Claude can", "Claude can't" and "Leaves your device".
- Actions: "Decline" on the leading side and "Allow for {duration}" on the trailing side, each with its keyboard shortcut shown as a key cap (Esc, ⌘ ↵).
- Resolved row: "Claude can read \`<path>\`, until the end of this session" with an "End access" button, or "Declined", and that the agent continues without it.

## Behavior
- The grant covers only the folder shown, with the access shown, for the time shown. Anything wider is a new prompt. The product enforces those limits; the agent can't widen them by asking in chat.
- Esc declines and ⌘ ↵ (Ctrl ↵ on Windows and Linux) allows, but only while focus is inside the card, so two prompts on one page never answer each other. Allow needs a modifier because it opens access; a bare Enter is not enough.
- No field or button takes focus when the card appears, so a keypress meant for the composer can't answer it.
- Decline is final for this request: the agent carries on without the folder, says what remains blocked, and doesn't ask again for the same folder unless the person brings it up.
- "End access" in the resolved row takes effect at once. The row then says the access ended, so the transcript shows when access started and stopped.
- The card rises and fades in, the details open by height, and the resolved row crossfades in; all are instant under reduced motion.

## Content guidelines
- Write the title as the question the person answers: "Allow Claude to read \`~/projects/ai-patterns/research/scout\`?". Don't use "Grant access?" or "Claude wants access to a folder".
- The limit line pairs what is safe with what has a cost, in that order: "can't change anything there" and then "files it uses leave your device". Never only the reassuring half.
- Name the duration in the button ("Allow for this session"). If the grant really is permanent, say "Always allow" and show it with **Access Request** instead.
- Use the path the person recognises, not an internal mount point or ID.

## Accessibility
- The card is an \`alertdialog\` labelled by its title and described by the limit line, so a screen reader reads both together.
- The disclosure is a button with \`aria-expanded\` and \`aria-controls\`, and its hidden text says "Show details" or "Hide details".
- The Allow button declares its shortcut with \`aria-keyshortcuts\`. The key caps are \`kbd\` elements, and the shortcuts duplicate the buttons, never replace them.
- The resolved row is a status region, and "End access" is a real button.

## Related patterns
- **Access Request** — Use it instead when the grant is saved on an environment or reaches other sessions.
- **Tool Approval** — Use it instead for one call on one file, with no grant that lasts.
- **Secret Request** — Use it instead when the agent needs a key for a host rather than files from the device.
- **Share Session** — Use it as well; what the agent reads from the folder can end up in a session someone shares later.
`;
