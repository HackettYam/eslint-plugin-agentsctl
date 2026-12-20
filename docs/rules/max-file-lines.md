# `agentsctl/max-file-lines`

The whole file is one deliverable, so the budget counts its raw physical lines — blank lines
  and comments included — and caps them per hosting block. It complements the core `max-lines`
  AST cap (which skips blanks and comments and only sees JS/TS): this rule sees every text the
  block parses, so the same contract holds for the markdown and CSS dialects. Exceeding the cap
  is reported once at the file root with an extraction prescription: the surplus moves to
  additional sibling files of the same family, never deleted or trimmed to fit the cap.

## How it works

- Registers one visitor per hosted dialect root — `Program` (JS/TS), `document` (markdown
  blocks) and `StyleSheet` (CSS blocks) — so one rule serves every text-cap contract.
- Counts the file text like `wc -l`: the source is normalized to `\n`, split, and a trailing
  newline adds no line.
- Compares the count against the block's `max` (fallback `300`) and reports `excess` ONCE at
  the AST root when the file is over.
- Never auto-fixes: the prescribed fix is an extraction the author performs, not an edit.

## Exemptions

- The `allow` option is a SUFFIX match on the normalized file path (for example `AGENTS.md`),
  so a named exemption holds wherever the file lives in the tree.

## Correct

```ts
// A file at the boundary: blanks and comments count, and it stays inside the cap.
const canvas = { rows: 40 }
```

```ts
// The trailing newline adds no line: the file counts exactly its written lines.
export const last = 1
```

Counting is physical and file-wide: the report fires once at the file root with the
  extraction prescription, never once per offending line.

## Incorrect

```ts
// One file holding every section of the family: over the cap it reports once at the root.
const canvas = { rows: 40 }
const sidebar = { links: 40 }
const footer = { notes: 40 }
```

```ts
// Comment lines count: a file padded with prose notes trips the cap like code does.
/* Section notes kept inline instead of extracted. */
const value = 1
```

Both snippets stand in for whole files past the cap: the first accumulates sibling
  responsibilities, the second pads with comments — the census sees both.

## Options

| Option | Rule default | Description |
| --- | --- | --- |
| `allow` | `[]` | Filename suffixes exempt from the budget, matched on the normalized path. |
| `max` | `300` | Physical line cap the hosting block declares. |

The composed `markdownRules` section declares `{ max: 300 }` (markdown and CSS budgets) and
  `agentsMdRules` declares the stricter `{ max: 180 }` hub tier for the ROOT `AGENTS.md` —
  the agent-context hub is an INDEX (core rules plus references to the dedicated topic
  docs). Consumer entries must declare the FULL option object: an `extras` record
  replaces the whole rule key.

## When to use it

- Any whole-file budget the dialect needs: markdown section files, CSS `@import` partials,
  module splits by responsibility.
- Documentation expected to stay progressive-disclosure sized: one topic per file.

## When not to use it

- When the real constraint is code size, not file size: the core `max-lines` cap counts code
  lines and skips blanks and comments.
- Files carrying a distinct whole-file budget through their own hosting block tier (the
  root `AGENTS.md` hub declares `agentsMdRules` `{ max: 180 }` instead of fragmenting the
  session context).

## References

- Related: core `max-lines` (the code-only cap) and `agentsctl/max-definitions-per-file` (the
  sibling module-definition cap).
- Sections: `src/sections/markdown-sections.ts` (`markdownRules`) and
  `src/sections/css-sections.ts` (`cssSourceRules`).
- Mechanics: `src/utils/files/line-census.ts` (+ `line-census-constants.ts`).
- No vendor twin: the rule is local to this plugin.
