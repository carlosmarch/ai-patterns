export const pattern = `# Take Control

## Summary
When an agent drives a browser for the person, its page is shown live with the agent's cursor moving and a one-line status of what it's doing. A single full-width button, "Take control", hands the page to the person: the agent stops, its cursor goes away, the page becomes clickable and a line says what the agent can still see ("Claude can see what you type."). The same button then reads "Give back control", and the agent picks up from the page as the person left it.

## When to use
- Browser or computer-use agents where the person watches the work live and may need to step in: a login, a CAPTCHA, a payment, a field only they know.
- The person wants to do one step themselves and let the agent carry on, e.g. checking the Thinking Loader page on a PR preview build before the agent moves to the next pattern.
- Any surface where an agent and a person can't both act on the same page at once, so who has control must be obvious.

## When not to use
- The agent works in the background and nobody watches: use the Background Tasks Drawer, and ask with Human in the Loop Question when it needs input.
- Approving one risky action with its arguments: use Tool Approval. Handing over the whole page is heavier than a yes or no.
- Stopping the agent for good: use the Stop Generation Button. Take control pauses it; it doesn't end the run.

## Anatomy
- **Browser chrome**: back, forward and reload, and the address bar with the page's URL. Navigation is disabled while the agent drives.
- **Live page**: the agent's view. While the agent drives, a still layer covers it so clicks and typing don't reach the page.
- **Agent cursor**: an arrow that glides to what the agent clicks, with a ring pulse on each click.
- **Status pill**: one line at the bottom of the page with a pulsing dot: "Opening the Code tab". Only while the agent drives.
- **Frame**: plain border while the agent drives, a stronger border while the person does.
- **Disclosure** (person drives): one short line under the page saying what the agent can still see, with an optional "Learn more" link.
- **Control button**: full width, filled. "Take control" or "Give back control".

## Behavior
- The agent starts with control. "Take control" hands it over at once: the agent finishes no further step, the cursor and status fade out, navigation enables, the frame border strengthens and the disclosure slides in.
- While the person drives, the agent doesn't act and doesn't queue clicks. It may watch, and the disclosure says so.
- "Give back control" returns it. The agent reads the page as it now is (a different tab, text the person typed) rather than replaying its old plan, and the status first says "Picking up where you left off".
- The button label swaps with a short vertical slide, so the change of owner reads as one motion.
- The agent can ask for the handoff itself (a login, a payment): it pauses, says why in the status, and the button stays the one place to take over.
- Closing the browser view ends the session; it is not the same as taking control.

## Content guidelines
- Button labels name the move from the person's side: "Take control", "Give back control". Not "Pause" or "Resume", which hide that someone else is driving.
- Status in the present tense, under about 40 characters, naming the thing: "Opening the Code tab", "Searching for Cost Estimate". Not "Working…".
- The disclosure states plainly what the agent can see while the person drives: "Claude can see what you type." Don't soften it; people type passwords here.
- Name the agent the way the rest of the product does.

## Accessibility
- While the agent drives the page is \`inert\`, so keyboard focus can't land in it and screen readers skip it; the cursor and status pill are \`aria-hidden\` decoration.
- A \`role="status"\` line announces each change of owner: "Claude is controlling the page." / "You have control of the page."
- The control button is a real \`<button>\` with a visible focus ring; disabled navigation uses \`disabled\`, not just a lighter color.
- With reduced motion, the cursor jumps instead of gliding, the click pulse and status dot ping are skipped, and labels fade instead of sliding.

## Related patterns
- **Human in the Loop Question** — Use it instead when the agent needs an answer, not the page.
- **Tool Approval** — Use it instead to approve one action the agent proposes.
- **Autonomy Mode Switcher** — Use it as well to set how much the agent may do before it hands over.
- **AI Disclosure Badge** — Use it as well to label what the agent made; this pattern's disclosure covers what it can see.
`;
