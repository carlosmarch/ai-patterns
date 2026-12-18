export const pattern = `# Automation Receipt

## Summary
A receipt for one item that went through an automation, read top to bottom on a thin rail. It starts with the input as it arrived, then each rule it passed is a check on the rail ("Not in the registry yet"), the AI's verdict is a card with a short reason ("High fit · Agents pattern — close to Agent Run Card, but it explains each decision"), and the routing rule says what followed ("A good fit, so it goes to the scout PR"). It ends with the message the automation actually sent, and one to three buttons for the person's next move. Each step plays in as it happens, so the run reads as cause and effect rather than a black box.

## When to use
- An automation sorts, scores or routes items on its own (scout findings, inbound requests, PR preview builds, support tickets) and people need to see why a given item ended up where it did.
- The AI makes one judgement call in the middle of otherwise fixed rules, and that call is the step people will question.
- The run ends in a hand-off: a message sent to a person or a channel that they act on ("Add to registry", "Open report", "Not a fit").
- Explaining an automation while you sell or set it up: one real item played through the rules shows what it does better than a diagram of the rules.

## When not to use
- Building or editing the rules themselves: use Trigger Condition. The receipt shows one run, not the workflow.
- A long agent run with many tool calls: use Agent Run Card or Expandable Trace. The receipt holds about five steps.
- Nothing is decided: a plain log line or a toast is enough.
- Many items at once: show a table of runs and open a receipt from a row.

## Anatomy
- **Input card**: a muted label naming the source ("Scout finding · research/scout/2026-12-18.md"), the item in full-strength text, and one line of evidence, quoted as it arrived.
- **Rail**: a 1px line on the left that joins the steps, drawn top-down as each step happens.
- **Check**: a small circle on the rail with a tick, and the rule and its result in one muted line. A stop shows a cross, ends the rail and is the last step shown.
- **Verdict card**: a label naming who decided and how fast ("Claude reads it, in seconds"), the verdict with an optional three-bar signal meter, and the reason in one line. While it runs, a pulsing working line ("Comparing it with the catalogue…") stands in for the verdict.
- **Delivery card**: a slightly tinted card with the sender's mark, name and time, the message as it was sent, the facts the routing used ("High fit · agents · job: trust"), and the actions.
- **Actions**: up to three; the first is the expected move and is filled, the rest are outlined. Always include a way to say the AI was wrong ("Not a fit").

## Behavior
- Steps appear one after another, about 850 ms apart. A card springs up from 8 px below; a check draws its rail segment, pops its circle and draws its tick, then its label slides in.
- A verdict card with a working line shows it for about a second, then swaps to the verdict; the signal bars grow in one by one and the reason fades in after the title.
- The delivery card springs in last, and its buttons follow with a short stagger.
- A stop check ("Already in the registry as Context Usage") ends the run there: the rail stops at the circle and no later steps are shown.
- Clicking an action presses it and disables the others, so a double click can't send two answers. The host decides what happens next and says so ("Marked not a fit. The scout won't raise it again.").
- "Not a fit" feeds back into the automation: it should change the next verdict, not only hide this one.
- Opened later, from a history or a link, the receipt shows every step at once without playing.

## Content guidelines
- Write every check as a result with its consequence, not as a rule name: "A good fit, so it goes to the scout PR", not "Route: fit ≥ high".
- Keep the reason to one line and make it specific to this item: "Close to Agent Run Card, but it explains each decision and ends on a hand-off", not "Matches criteria".
- Quote the input as it arrived, with the source, so people can check the verdict against it.
- Put the verdict in two to four words: fit level, then the class ("High fit · Agents pattern").
- The delivery message is the one sentence that was actually sent. Don't rewrite it for the receipt.
- Labels are short and in the language people use: "Not spam", "Not in the registry yet". Avoid internal step IDs.

## Accessibility
- The receipt is an ordered list (\`<ol>\`) with an accessible name ("How the scout routed this finding"); each step is a list item, so order is announced.
- While it plays the list is \`aria-busy\`, and a polite live region announces each step once it settles ("Not in the registry yet", "Claude reads it, in seconds: High fit · Agents pattern"). A stop is announced as "Stopped: …".
- The rail, the check marks and the signal bars are decorative (\`aria-hidden\`); every meaning they carry is also in text.
- Actions are real \`<button>\`s with visible focus rings; the picked one has \`aria-pressed\`.
- With reduced motion, or with \`animate\` off, the whole receipt shows at once with no drawing, popping or working state.

## Related patterns
- **Trigger Condition** — Use it instead to build or edit the workflow; link to it from the receipt's rules.
- **Agent Run Card** — Use it instead for a live, many-step agent run with timings.
- **Confidence Indicator** — Use it as well when the verdict's strength needs more than three bars.
- **Next Step Card** — Use it instead when the hand-off ends an agent's turn in a conversation rather than an automation.
- **Expandable Trace** — Use it as well to let people open the full reasoning behind the verdict card.
`;
