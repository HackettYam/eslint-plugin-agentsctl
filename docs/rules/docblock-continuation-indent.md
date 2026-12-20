# `agentsctl/docblock-continuation-indent`

Wrapped prose inside a block comment keeps one extra blank of indent on every continuation
  line, beyond the parent line's content column. The `*` rail stays at its position and the
  text column walks one blank deeper, so a wrapped sentence is visibly a wrap and never a
  broken flush line. The contract mirrors `agentsctl/md-wrap-continuation`, which applies
  the same shape to markdown paragraphs.

## How it works

- Visits the `Program` once and walks every `Block` comment through `getAllComments()`.
- The comment value is partitioned into runs: a run opens at its first content line (prose
  or a `@tag` line — a tag always opens a fresh run) and closes at a blank line or the
  comment end.
- The content column is `*`-aware: leading blanks, the optional `*` marker and the blanks
  after it are stripped before measuring.
- Every continuation line of a run must sit at least one blank deeper than the run's
  parent content column; shallower lines report `shallowWrap` with the source line number,
  the found indent and the expected one.
- The report anchors to the comment node; there is no fix.

## Exemptions

- Line comments (`//`): the docblock contract does not read them.
- Directive comments (`eslint-disable`, `v8 ignore`, `@vitest-environment`, ...):
  configuration payloads, not prose paragraphs.

## Correct

```ts
/**
 * Two runs separated by a blank line restart
 *  the parent column per run.
 *
 * The second paragraph wraps its lines
 *  under its own parent.
 */
const value = 1
```

```ts
/* v8 ignore next 2 */
const value = 1
```

Continuation lines carry one blank beyond the parent content column, and a blank line
  closes a run so the next paragraph restarts at its own parent column; the directive
  comment never counts as a prose run.

## Incorrect

```ts
/**
 * Shared constants for the family — the rule requires consuming the
 * imported ones.
 */
const value = 1
```

```ts
/**
 * @param plan The plan record the use case
 * finishes before returning.
 */
function handler(plan) {}
```

Both wraps sit flush with the parent text column: the continuation needs one extra blank
  after the `*` marker, in the summary run and inside the tag run alike.

## Options

This rule takes no options: the one-blank wrap contract and the run partition are fixed in
  the source.

## When to use it

- Every code scope that writes docblocks: the wrapped shape makes comment diffs readable
  and keeps the text column stable.
- Together with its markdown twin `agentsctl/md-wrap-continuation`, so code comments and
  documentation follow the same visual contract.

## When not to use it

- Codebases whose comment prose never wraps: the rule stays silent for single-line
  blocks, so a never-wrap style is compatible but gains nothing.
- Directives-only files: tooling comments are skipped, so the rule simply stays silent.

## References

- Related: `agentsctl/md-wrap-continuation` (the markdown twin),
  `agentsctl/file-header` (the header shape the wrap lives inside),
  `agentsctl/jsdoc-quality` (the prose quality of the same blocks).
- Section: `src/sections/discipline-sections.ts` (`disciplineRules`).
- Mechanics: `src/utils/comments/docblock-wrap.ts` (checker) with `docblock-runs.ts`
  (run partition) and `docblock-scan.ts` (`*`-aware content column).
