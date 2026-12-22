// What a component.tsx needs besides itself, read from its imports. Shared by the
// site's Markdown and JSON (src/lib/agent.ts) and scripts/build-skill.mjs, so keep
// this file free of imports.

/** npm packages the component imports (skipping `react`, path aliases and relative imports). */
export function getDependencies(source: string) {
  const deps = new Set<string>();
  for (const [, spec] of source.matchAll(/from\s+["']([^"']+)["']/g)) {
    if (spec.startsWith(".") || spec.startsWith("@/")) continue;
    const name = spec.startsWith("@") ? spec.split("/").slice(0, 2).join("/") : spec.split("/")[0];
    if (name === "react" || name === "react-dom" || name === "next") continue;
    deps.add(name);
  }
  return [...deps].sort();
}

/** Internal helpers (e.g. `@/lib/utils`) the component imports, so an agent knows to bring them along. */
export function getLocalImports(source: string) {
  return [...source.matchAll(/from\s+["'](@\/[^"']+)["']/g)].map(([, spec]) => spec).filter((v, i, a) => a.indexOf(v) === i);
}

/** Markdown listing what to install and provide before using the component ("" if nothing). */
export function describeSetup(source: string) {
  const deps = getDependencies(source);
  const local = getLocalImports(source);
  const notes = local.map((spec) => {
    if (spec === "@/lib/utils") return `\`${spec}\` (\`cn\`, the usual \`clsx\` + \`tailwind-merge\` helper)`;
    const pattern = spec.match(/^@\/registry\/([^/]+\/[^/]+)\/component$/);
    return pattern ? `\`${spec}\` (the \`${pattern[1]}\` pattern's component)` : `\`${spec}\``;
  });
  return [
    deps.length ? `npm dependencies: ${deps.map((d) => `\`${d}\``).join(", ")}\n\n` : "",
    notes.length ? `Local imports to provide: ${notes.join(", ")}.\n\n` : "",
  ].join("");
}
