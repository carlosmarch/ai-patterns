// Pattern search for the MCP server's search_patterns and recommend_pattern tools.
//
// buildSearchTerms runs at build time (src/app/api/mcp-data.json/route.ts), so
// the Worker only looks words up and stays inside its CPU limit. Keep this file
// free of imports: the Worker, Next.js and scripts/check-search.mjs all load it.
//
// After changing anything here, run `npm run search:check`.

/** Stemmed word → how much the pattern is about it. */
export type SearchTerms = Record<string, number>;

type SearchSource = { title: string; slug: string; category: string; description: string; uxDoc: string };

const STOPWORDS = new Set(
  (
    "a about after ai all also am an and any are as at be been before being but by can could did do does doing for from get give " +
    "had has have having he her his how i if in into is it its just kind let lets like make makes me might more my need needs no not now of off " +
    "on one or our out over own pattern patterns please put say says she should show showing shows so some something take tell tells that the " +
    "their them then there these they thing this those to too ui up us use used user users using very want wants was way we were what when where " +
    "which while who why will with without would you your"
  ).split(" "),
);

/** Folds simple variants together: approve / approves / approval / approving. */
export function stem(word: string) {
  let w = word;
  if (w.length > 4 && w.endsWith("ies")) w = `${w.slice(0, -3)}y`;
  else if (w.length > 3 && w.endsWith("s") && !/(ss|us|is)$/.test(w)) w = w.slice(0, -1);
  for (const suffix of ["ations", "ation", "ing", "ion", "al", "ed", "er"]) {
    if (w.endsWith(suffix) && w.length - suffix.length >= 4) {
      w = w.slice(0, -suffix.length);
      break;
    }
  }
  // stopping → stop, but keep "call" and "access".
  if (w !== word && /([bdgmnprt])\1$/.test(w)) w = w.slice(0, -1);
  if (w.length > 3 && w.endsWith("e")) w = w.slice(0, -1);
  return w;
}

const words = (text: string) => text.toLowerCase().replace(/['’]/g, "").split(/[^a-z0-9]+/).filter(Boolean);
const tokenize = (text: string) => words(text).filter((w) => w.length > 1 && !STOPWORDS.has(w)).map(stem);

/** The body of a spec section ("## Name"), or "" if the spec lacks it. */
export function section(uxDoc: string, name: string) {
  const start = uxDoc.indexOf(`## ${name}\n`);
  if (start < 0) return "";
  const body = uxDoc.slice(start + name.length + 4);
  const end = body.indexOf("\n## ");
  return end < 0 ? body : body.slice(0, end);
}

/**
 * The words a pattern can be found by. Only the sections that say what it is
 * for count: "When not to use" and "Related patterns" describe other patterns.
 */
export function buildSearchTerms(p: SearchSource): SearchTerms {
  const terms: SearchTerms = {};
  const add = (text: string, weight: number) => {
    for (const t of new Set(tokenize(text))) terms[t] = (terms[t] ?? 0) + weight;
  };
  add(`${p.title} ${p.slug}`, 6);
  add(p.description, 3);
  add(p.category, 1);
  add(section(p.uxDoc, "Summary"), 1);
  add(section(p.uxDoc, "When to use"), 1);
  return terms;
}

/**
 * What people call things → the catalogue's own words. A phrase may contain
 * stopwords ("not sure"); it matches whole words, after stemming.
 */
const SYNONYMS: [phrases: string[], means: string][] = [
  [["spinner", "loading", "busy", "still working", "in progress", "please wait"], "loader"],
  [["waiting"], "loader progress"],
  [["reasoning", "chain of thought"], "thinking thought"],
  [["permission", "consent", "authorize", "confirm", "allow", "sign off"], "approval permission"],
  [["risky", "dangerous", "destructive", "delete"], "approval"],
  [["undo", "revert", "roll back", "rollback", "go back"], "undo restore checkpoint"],
  [["price", "pricing", "money", "spend", "expensive", "credits", "bill"], "cost"],
  [["not sure", "unsure", "how sure", "uncertain", "uncertainty", "certainty", "accuracy"], "confidence sure"],
  [["reference", "footnote", "where it came from", "cite"], "citation source"],
  [["microphone", "mic", "speak", "speech", "dictate", "dictation", "talk"], "voice listening"],
  [["offline", "network", "internet", "no connection"], "connectivity connection"],
  [["quota", "too many requests", "limit reached", "throttle"], "rate limit"],
  [["failed", "failure", "crash", "went wrong", "broken"], "error"],
  [["cut off", "cut short", "truncated", "incomplete", "interrupted"], "partial"],
  [["cancel", "abort", "halt", "interrupt"], "stop"],
  [["api key", "password", "token", "credential"], "secret key"],
  [["llm", "gpt", "switch model"], "model"],
  [["input", "text box", "textbox", "text field", "chat box"], "composer prompt"],
  [["file", "image", "photo", "document"], "attachment file"],
  [["drag", "drag and drop", "dropzone"], "drop"],
  [["improve", "rewrite"], "enhance"],
  [["what changed", "what it changed"], "diff recap"],
  [["code changes", "changed files", "pull request"], "diff"],
  [["shell", "console output", "command output", "logs"], "terminal"],
  [["button", "cta", "call to action"], "button"],
  [["private", "temporary chat", "anonymous"], "incognito private"],
  [["remember", "remembers"], "memory"],
  [["steps", "todo", "to do", "checklist"], "task list plan"],
  [["onboarding", "first run", "getting started"], "onboarding setup"],
  [["teammate", "colleague", "coworker"], "members people"],
  [["like", "dislike", "rate the answer", "thumbs"], "feedback thumbs"],
  [["shortcut", "keyboard"], "command palette"],
  [["generated by ai", "made by ai", "written by ai", "ai generated", "ai made"], "disclosure generated"],
];

const stemPhrase = (text: string) => ` ${words(text).map(stem).join(" ")} `;
const synonyms = SYNONYMS.map(([phrases, means]) => ({ phrases: phrases.map(stemPhrase), means: tokenize(means) }));

const SYNONYM_WEIGHT = 0.8;
const TYPO_WEIGHT = 0.7;
/** Keeps junk input from costing Worker CPU. */
const MAX_QUERY_LENGTH = 300;
/** Results scoring under this share of the best one are noise. */
const MIN_SHARE = 0.3;

/** True if one insertion, deletion, substitution or swap turns `a` into `b`. */
function isOneEditApart(a: string, b: string) {
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  const restA = a.slice(i);
  const restB = b.slice(i);
  return (
    restA.slice(1) === restB.slice(1) ||
    restA.slice(1) === restB ||
    restA === restB.slice(1) ||
    (restA.length > 1 && restA[0] === restB[1] && restA[1] === restB[0] && restA.slice(2) === restB.slice(2))
  );
}

/** "Tool Approval" → "tool-approval". */
export const slugify = (text: string) => words(text).join("-");

/** Ranks `patterns` for a free-text query, best first. A pattern's exact title or slug always wins. */
export function searchPatterns<T extends { title: string; slug: string; terms: SearchTerms }>(patterns: T[], query: string, limit: number): T[] {
  const text = query.slice(0, MAX_QUERY_LENGTH);

  // How many patterns use each word: rare words say more than common ones.
  const counts = new Map<string, number>();
  for (const p of patterns) for (const t in p.terms) counts.set(t, (counts.get(t) ?? 0) + 1);

  const wanted = new Map<string, number>();
  const want = (term: string, weight: number) => wanted.set(term, Math.max(wanted.get(term) ?? 0, weight));

  const phrase = stemPhrase(text);
  const explained = new Set<string>();
  for (const { phrases, means } of synonyms) {
    const hits = phrases.filter((p) => phrase.includes(p));
    if (hits.length === 0) continue;
    for (const hit of hits) for (const w of hit.trim().split(" ")) explained.add(w);
    for (const term of means) want(term, SYNONYM_WEIGHT);
  }
  for (const word of new Set(words(text))) {
    const term = stem(word);
    if (word.length < 2 || STOPWORDS.has(word)) continue;
    if (counts.has(term)) want(term, 1);
    // Short words are too often one letter from an unrelated one (bread, break).
    else if (word.length >= 6 && !explained.has(term)) {
      for (const known of counts.keys()) if (isOneEditApart(term, known)) want(known, TYPO_WEIGHT);
    }
  }

  const name = slugify(text);
  const isNamed = (p: T) => p.slug === name || slugify(p.title) === name;

  const scored = patterns
    .map((pattern) => {
      let score = 0;
      for (const [term, weight] of wanted) {
        const strength = Object.hasOwn(pattern.terms, term) ? pattern.terms[term] : 0;
        if (strength > 0) score += weight * Math.log(1 + patterns.length / counts.get(term)!) * (strength / (strength + 3));
      }
      return { pattern, score };
    })
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score);
  const best = scored[0]?.score ?? 0;
  return scored
    .filter((r) => r.score >= best * MIN_SHARE || isNamed(r.pattern))
    .sort((a, b) => Number(isNamed(b.pattern)) - Number(isNamed(a.pattern)))
    .slice(0, limit)
    .map((r) => r.pattern);
}
