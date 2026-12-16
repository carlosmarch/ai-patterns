export const pattern = `# Next Step Card

## Summary
When an agent ends a turn, a small card under its reply says in two or three sentences what is now true and what isn't done yet. If something is the person's call, it then asks one question with one or two buttons. The first button is the agent's pick and carries a ⌘↵ shortcut. The full reply above it stays the answer; the card is the handoff, so a person who skims or comes back later knows where the work stands and what is waiting on them.

## When to use
- Agent turns that changed things (files, branches, a deploy) where the reply is long and the state ("pushed but not merged") is easy to miss.
- The turn ends on a go-ahead only the person can give: open the PR, merge, publish, run the paid step.
- People follow the session from a phone or come back to it later, and need the status and the pending decision in one glance.

## When not to use
- Short answers or chat with nothing pending. A recap of "I answered your question" is noise.
- The agent is mid-task and needs a choice to keep going: use Composer Question.
- Several decisions at once: use Clarifying Questions or Human in the Loop Question. The card asks exactly one.
- Approving a concrete risky action with its arguments: use Tool Approval.

## Anatomy
- **Card**: under the agent's final message, with a border and a flat background.
- **"Waiting on you" label** (optional): shown when the agent is stopped until the person answers.
- **Recap**: two or three muted sentences. First what changed, then where it stands, including what isn't done or wasn't checked.
- **Close (×)**: puts the card away without answering.
- **Question**: one line in full-strength text, the decision that's the person's call.
- **Primary button**: the agent's recommendation, filled, with the shortcut shown as key caps (⌘ ↵, or Ctrl ↵ off Mac).
- **Secondary button** (optional): a realistic alternative, often "Not yet". Never more than two.

## Behavior
- The card springs in once the turn's work is done, after the reply. It is never shown while the agent is still working.
- With no question, it shows the recap alone and no buttons.
- A button click sends its label as the person's next message, so the thread records the decision ("Open PR"). The card then folds away.
- ⌘↵ (Ctrl+↵) picks the first button from anywhere, including the composer, while the card is open. Escape inside the card dismisses it.
- After a pick, the other button is disabled, so a double click can't send both answers.
- × only hides the card: the agent does nothing and the person can still type any reply.
- Only the latest turn's card is live. When the next turn starts, an earlier unanswered card goes away.

## Content guidelines
- Recap in two or three short sentences, under about 300 characters: "Drop Overlay is registered and the skill docs are regenerated. The work is pushed to the branch, but no pull request is open yet."
- Say what isn't done or wasn't verified. "Not merged yet" and "I didn't run the preview build" are the most useful words in the card.
- Ask one direct question, under about 100 characters: "Should I open a pull request and share the preview build?" No reasons or option lists in the question.
- Button labels are 1–3 words that make sense without the question: "Open PR", "PR and merge", "Not yet". Avoid a bare "Yes".
- Put the recommended answer first, and don't call it recommended: position and the shortcut already say so.
- Write in the language the person writes in.

## Accessibility
- The card is a \`region\` labelled by its question, so screen reader users can jump to it.
- The primary button has \`aria-keyshortcuts\` (\`Meta+Enter\` or \`Control+Enter\`). The key caps are \`aria-hidden\`.
- Buttons are real \`<button>\`s with visible focus rings; the close button is labelled "Dismiss".
- The card doesn't take focus when it appears, so it never interrupts typing in the composer.
- With reduced motion, the card fades in and out and the pressed-button pulse is skipped.

## Related patterns
- **Composer Question** — Use it instead when the agent is blocked mid-task on one choice with several options.
- **Follow-Up List** — Use it instead to suggest next questions after an answer, when nothing is pending.
- **Publish Gate** — Use it as well when the go-ahead is publishing: the card asks, the gate checks.
- **Diff Summary Card** — Use it as well to show what changed in detail; the card only states the outcome.
`;
