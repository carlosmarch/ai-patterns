export const pattern = `# Secret Request

## Summary
A prompt the agent raises when a step needs a key, token or password it doesn't hold, such as the API key \`npm run scout\` needs to call the Claude API. The card names the one host the secret is for and says plainly where it will be stored and who else can use it. "Enter secret" opens a masked field owned by the product. The value goes from that field to the secret store and from there only into requests to that host; the agent learns only whether a secret now exists. "Not now" lets the agent carry on without it.

## When to use
- An agent's call to an API fails for lack of credentials (a 401 or 403), or the task plainly needs a key no connector already covers, and only the person has it.
- The product can keep the secret out of the agent's context, for example by having a proxy add it to outgoing requests or by storing it in a vault the agent reads by name.
- The secret is tied to one host, so the prompt can promise exactly where it will be sent.

## When not to use
- The service has a connector or OAuth sign-in. Send the person through that flow; don't ask them to paste a key.
- The change is to settings rather than a secret, such as allowing a host or widening a folder. Use **Access Request**, which shows the before → after.
- Never ask for the secret in the chat or composer. If this prompt can't be shown, tell the person where to add the key in settings and stop there.
- The agent needs the raw value inside its sandbox (a database password in a config file, an SSH key). Say this prompt can't help, and point to where those secrets are configured.

## Anatomy
- Header: a key tile and the request as one sentence: "{Agent} needs a secret for \`{host}\`". The host is monospace and exact.
- Storage line: where it is saved and who else can use it ("Saved to this session's environment. Every session there can use it…"). The product writes this, not the agent.
- Reason (optional): the agent's own sentence on which step needs it, captioned "{Agent}'s reason", so it reads as a quote.
- Secure form (after "Enter secret"): a prefilled, editable name, then the masked value field with a show/hide toggle, and a hint repeating that it is only sent to the host.
- Footer: "Not now" (or "Back" once the form is open) on the leading side and the primary action on the trailing side: "Enter secret", then "Save secret".
- Resolved row: "Anthropic API key saved · api.anthropic.com" with "Only sent to api.anthropic.com. Claude never sees the value", or "No secret added", and that the agent continues without it.

## Behavior
- Two steps on purpose: the first is the decision ("do I want to give this agent a key for this host?"), the second is the entry. The person can read the whole request before any field takes focus.
- The value never reaches the agent: it isn't in the transcript, the tool result or the resolved row. \`onSave\` hands it to the product's secret store, and the agent only gets "saved" or "declined". Clear the field as soon as it's handed over.
- "Save secret" stays disabled until there is a value; Enter submits the form. The field turns off autocomplete and spell check, so the browser doesn't store it or send it to a spell-check service.
- "Not now" is final for this request: the agent carries on without it, says what remains blocked, and doesn't raise the same request again in this session.
- After a save, the agent retries the step that failed. If the first retry is still refused while the secret propagates, it waits briefly and retries once more; it doesn't ask again.
- Entry is a short rise and fade, the form opens by height, and the resolved row crossfades in. All drop to instant under reduced motion.

## Content guidelines
- Name the host, not the product: "api.anthropic.com", not "Anthropic". The host is the promise.
- The storage line is plain and complete about reach: whose sessions, which environment, shared or not. Don't soften it to "stored securely".
- The reason names the step it unblocks ("npm run scout calls the Claude API…"), not a claim that sharing is safe.
- Buttons say what happens: "Enter secret", "Save secret", "Not now". Avoid "Allow" here, because nothing is being allowed yet.

## Accessibility
- The card is an \`alertdialog\` labelled by its title. Each field has a real \`label\`, and the value field is described by its hint.
- The show/hide toggle is a button with \`aria-pressed\` and a label that changes with its state.
- Focus moves into the value field only when the form opens, never when the card first appears.
- The resolved row is a status region, so the outcome is announced.

## Related patterns
- **Access Request** — Use it instead for changes to settings the agent works within (network, folders). Secrets go through this card.
- **Connector Panel** — Use it instead when the service has a connector. People can review and remove standing access there later.
- **Tool Approval** — Use it as well for the call that needs the secret, when that call itself needs a yes.
`;
