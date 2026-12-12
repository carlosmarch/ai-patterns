export const pattern = `# Drop Overlay

## Summary
A full-surface drop target that appears the moment a file is dragged over the app window: the conversation blurs behind a bordered panel with a small fan of file-type icons and a "Drop files here" label, and dropping anywhere on it attaches the file to the next message. It turns the whole view into the target, so the user doesn't have to aim for a small composer while holding a file.

## When to use
- Chat and agent views where people bring their own material — a \`research/scout/<date>.md\` report to check against the registry, a screenshot from another product, a failing PR preview log.
- When the composer is small relative to the window, or scrolled out of view in a long thread, and a precise drop would be fiddly.
- Alongside an attach button, as the faster path for people who already have the file open in Finder or Explorer.

## When not to use
- As the only way to attach. Drag and drop needs a pointer and a second window; always keep a file-picker button.
- On a surface where a dropped file could mean different things in different places (a board, a file tree, an editor with its own drop handling) — use local drop zones that say what each will do.
- For text or links dragged from within the page; only show it when the drag actually carries files.
- While attachments can't be accepted (a response is streaming, the attachment limit is reached) — don't invite a drop you will reject; show why instead.

## Anatomy
- Surface: the region the overlay covers, normally the whole conversation view, not just the composer.
- Scrim: a translucent background with a blur over the content, so the view stays recognisable but clearly inactive.
- Target border: a coloured border inset from the surface's edges, marking where a drop will land.
- Icon fan: three small file-type icons (image, documents, folder), tilted apart — decorative, signalling "any file".
- Label: "Drop files here", plus an optional hint line with accepted types and the size limit.
- The attachment that results: a chip in the composer (see **Attachment Chip**), not anything inside the overlay.

## Behavior
- Appears on the first \`dragenter\` that carries files anywhere over the surface, with a quick fade and the icons springing apart; there is no delay to wait out.
- Stays steady while the pointer moves across child elements — count enter/leave events rather than hiding on the first \`dragleave\`, or it flickers.
- Disappears when the drag leaves the surface, is cancelled with Escape, or is dropped outside the window.
- Dropping anywhere on the surface attaches every file at once and hands them to the composer, which shows each as a chip with its own upload progress. The overlay itself never shows progress.
- Prevents the browser's default of opening the file in the tab, but only over the surface.
- Files that are too large or of an unsupported type still drop, then appear as chips in an error state with the reason — the overlay doesn't try to predict rejection mid-drag, since file details aren't available until the drop.
- With reduced motion, the overlay and icons appear without movement.

## Content guidelines
- Keep the label to an instruction: "Drop files here". Not "Upload", which suggests a separate step.
- Use the hint line for constraints the user would otherwise discover by failing: "Markdown, PDF, images or code · up to 30 MB each".
- If dropped files go somewhere specific, name it: "Drop to add to Catalogue review".

## Accessibility
- Always provide an attach button with an accessible name ("Attach files") that opens the file picker; the overlay is a shortcut, never the only path.
- The overlay is pointer-only and decorative to assistive tech: \`pointer-events: none\`, icons \`aria-hidden\`. Announce its label through a polite live region when it appears.
- Keep the label's contrast against the blurred scrim at 4.5:1 — test it over busy content, not an empty view.
- After a drop, announce what was attached ("2026-12-08.md attached") from the composer's chip list.

## Related patterns
- **Attachment Chip** — Use it as well: it shows what the drop attached, with progress, retry and remove.
- **Prompt Bar** — Use it as well; it's the composer the dropped files join.
- **Context Chips** — Use it instead when the context comes from inside the product (a page, a selection) rather than files from the user's computer.
`;
