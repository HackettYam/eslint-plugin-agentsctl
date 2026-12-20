# `agentsctl/english-comments`

Every comment in the repository is English prose: line comments, plain block comments and
  JSDoc blocks alike. The detector strips JSDoc tag structure first and drops inline code
  spans and URLs from the token scan, then combines independent evidence — Spanish
  punctuation, accents, morphology, content words and function-word dominance — so a
  single isolated loanword never reports. The rule never edits code; the comment is
  rewritten by the author.

## How it works

- Visits the `Program` once and reads every comment through `getAllComments()`.
- The body loses its JSDoc tag structure before scoring: tag names and parameter subjects
  are structural, so only the prose descriptions count as evidence.
- The token scan drops inline code spans and URLs before counting evidence.
- The body is Spanish when any gate fires: `¿`/`¡` punctuation, an accented token with
  support, Spanish morphology beside Spanish vocabulary, two Spanish content words (or one
  with no English stopwords), or Spanish function words dominating the English hypothesis
  in a long-enough text.
- The report anchors to the comment node with message `spanishComment`; there is no fix.

## Exemptions

- Comments whose normalized body starts with an exact tooling directive form:
  `eslint-disable`, `eslint-enable`, `eslint-env`, `v8 ignore`, `istanbul ignore`,
  `c8 ignore`, `prettier-ignore`, `@ts-check`, `@ts-ignore`, `@ts-expect-error`,
  `@ts-nocheck`, `@jest-environment` and `@vitest-environment`. A leading family prefix
  alone (prose that merely names `eslint.config.ts`) is NOT a directive and must document
  code in English.

## Correct

```ts
// Reads the record from the catalog before returning it.
const value = 1
```

```ts
// Calls `leerArchivo` before the adapter resolves the path.
const value = 1
```

The first comment is English prose; the second stays free because the code span removes
  the Spanish identifier from the token evidence before scoring.

## Incorrect

```ts
// Devuelve el registro del catálogo.
const value = 1
```

```ts
/* ¿El worktree está limpio? */
const value = 1
```

The first comment carries Spanish content words and accents; the second trips the
  punctuation gate — the inverted question mark is evidence on its own.

## Options

This rule takes no options: the directive exemption set and the detector evidence are
  fixed in the source.

## When to use it

- Every code scope of the platform: comments are part of the deliverable and one language
  keeps them greppable and consistent.
- Together with `agentsctl/english-content`, which applies the same detector to string
  values so Spanish lives only in the `es` i18n copy resources.

## When not to use it

- Repositories that document in another language by decision: the rule has no path
  exemption and reads every file it is applied to — scope it out in the consumer
  composition instead.
- Generated or vendored code where comments are not maintained: the findings stay until
  the prose is rewritten, and the rule offers no autofix.

## References

- Related: `agentsctl/english-content` (the same detector over string values),
  `agentsctl/docblock-continuation-indent` (the wrap shape of the same comments),
  `agentsctl/no-eslint-disable` (directives are configuration, and silencing stays out).
- Section: `src/sections/discipline-sections.ts` (`disciplineRules`).
- Mechanics: `src/utils/comments/language.ts` (detector), `src/utils/comments/directives.ts`
  (directive forms).
