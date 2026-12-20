# `agentsctl/english-content`

Every string value in the repository is English prose, with the sole exception of the
  Spanish i18n copy resources and the docs trees, which are data. The rule reuses the
  comment-language detector over string literals and template chunks, after a prose-shape
  filter: identifiers, paths and URLs never reach the scoring. JSX attribute copy is owned
  by `agentsctl/i18n-copy-ban` and stays out of this rule. The rule never edits code.

## How it works

- Files whose repo-relative path is exempt return early: the whole file stays silent.
- Visits `Literal` nodes carrying a string value and `TemplateElement` nodes carrying raw
  chunk text.
- A regex literal (a `Literal` that carries a `regex`) skips the scan: pattern syntax is
  not prose.
- A literal whose parent is a `JSXAttribute` skips the scan: attribute copy belongs to
  `agentsctl/i18n-copy-ban`.
- The value reaches the detector only when it is prose-shaped (internal whitespace) or a
  bare alphabetic word; separator-shaped values (identifiers, paths, rule ids, URLs) exit
  before scoring.
- The report anchors to the literal or template node with message `spanishContent`; there
  is no fix.

## Exemptions

- Path exemptions (matched against the repo-relative path): `docs/` trees,
  `i18n/resources/es/` copy resources, the detector data hooks (`language-` files under
  `utils/comments`) and `__tests__/` directories.
- Regex literals: the pattern source is syntax, not prose.
- JSX attribute values: copy ownership lives in `agentsctl/i18n-copy-ban`.

## Correct

```ts
const copy = 'Reads the record from the catalog before returning it.'
```

```ts
const pattern = /(ruptura|catálogo)/gu
```

The first value is English prose; the second stays free because a regex literal is pattern
  syntax — the Spanish words inside it describe a match, not a message.

## Incorrect

```ts
const copy = 'Devuelve el registro del catálogo.'
```

```ts
const title = `¿El worktree está limpio?`
```

Both values are Spanish prose: the literal carries accented content words and the template
  chunk trips the punctuation gate on its own.

## Options

This rule takes no options: the exemption paths and the prose-shape filter are fixed in
  the source.

## When to use it

- Product code of every layer: user-visible copy belongs in the i18n resources, and
  user-visible error messages keep English defaults.
- Together with `agentsctl/english-comments`, which applies the same detector to comments,
  and `agentsctl/i18n-copy-ban`, which routes JSX copy to the resources.

## When not to use it

- The exempt zones by design: docs trees, `es` copy resources, detector data hooks and
  test directories — strings are the product or the fixture there.
- Files that legitimately carry non-English data strings outside the i18n tree: the rule
  has no option to extend the exemption set, so the path contract is composition work.

## References

- Related: `agentsctl/english-comments` (same detector over comments),
  `agentsctl/i18n-copy-ban` (JSX copy ownership), `agentsctl/no-magic-string` (named
  constants for the values this rule reads).
- Section: `src/sections/discipline-sections.ts` (`disciplineRules`).
- Mechanics: `src/utils/comments/content-shape.ts` (path exemptions and prose shape),
  `src/utils/comments/language.ts` (detector).
