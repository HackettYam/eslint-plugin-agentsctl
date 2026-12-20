# `agentsctl/no-eslint-disable`

No rule is silenced or reconfigured from a comment: `eslint-disable`,
  `eslint-disable-next-line`, `eslint-enable`, the legacy `eslint-env` and inline
  configuration comments are all forbidden. Scope deviations are declared through
  `appBlock` with justified extras in the composition — silencing a rule is a platform
  decision, not a file decision. The rule reports the directive comment; it never edits
  code.

## How it works

- Reads every comment of the file once (`getAllComments` at rule setup, no visitors).
- A comment whose value, trimmed at the start, begins with `eslint` followed by a space,
  or with the `eslint-` prefix, reports the `directive` message on the comment node — the
  lexical gate covers every directive spelling of the ecosystem.
- The test is purely lexical: an ordinary comment that happens to OPEN with the word
  `eslint` also reports, so prose opens with another word.
- The rule never auto-fixes: the fix is the composition (a justified extra), not the file.

## Correct

```ts
const asFoo = (value: unknown): FooShape => value as FooShape
```

```ts
// The eslint scanner runs in the lint segment; the rule set is composed centrally.

export const mode = 'strict'
```

A questionable conversion is named at the boundary instead of silenced; a comment that
  mentions eslint mid-sentence stays clean, because the lexical gate only reads the OPENING
  of the comment.

## Incorrect

```ts
// eslint-disable-next-line no-console
console.error('failed')
```

```ts
/* eslint eqeqeq: 'off' */
```

The first comment silences one line; the second reconfigures a rule inline. Both open a
  directive and both are reported — the deviation belongs in the composition extras.

## Options

This rule takes no options: every directive spelling is banned, and the lexical prefix
  test is fixed in the mechanics. The package composes it through `disciplineRules` in
  `src/sections/discipline-sections.ts` at plain `error`.

## When to use it

- Packages and platforms where scope exceptions must live in one audited place.
- Codebases that treat suppression as a review finding instead of a file-local escape.

## When not to use it

- Generated or vendored trees that ship their own directives and cannot be rewritten:
  exclude them from the rule scope in the composition instead.
- Exploratory prototypes that legitimately toggle rules per file: the platform contract
  forbids the pattern, so the rule fights it by design.

## References

- Related: `agentsctl/no-inline-rules` (exceptions live in the composition, not in the
  file), `agentsctl/english-comments` (comments are the audited surface, in the same
  `utils/comments` family).
- Section: `src/sections/discipline-sections.ts` (`disciplineRules`).
- Mechanics: `src/utils/comments/eslint-directive.ts` (the lexical directive gate).
