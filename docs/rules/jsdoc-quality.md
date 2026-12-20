# `agentsctl/jsdoc-quality`

JSDoc prose must describe concrete behavior: the summary names what the symbol does and
  every supported tag explains the real role of its subject. Placeholder prose ("Result of
  the operation", "Props", "Returns it") and descriptions shorter than the configured word
  budget are rejected, so generated documentation cannot regress to boilerplate. The rule
  judges prose only: block and tag presence stays with the `jsdoc/require-*` vendor
  family, and the header shape stays with `agentsctl/file-header`.

## How it works

- Visits the `Program` once and reads every comment; only JSDoc blocks (`Block` comments
  whose value starts with `*`) are judged.
- The block is parsed into the summary prose (the lines before the first tag) and the
  ordered tag list.
- Only `@param`, `@property` and `@returns` descriptions are judged; every other tag
  passes through untouched.
- A description is flat when its normalized text matches the generic-phrase archive or a
  generic pattern: the placeholder family reports `<kind>Flat`.
- Otherwise the content-word count (words minus English function words) must reach the
  budget of its kind; an undersized description reports `<kind>TooShort`, and a block
  without a summary line reports `summaryMissing`.
- Every finding reports in source order, anchored to the comment node; there is no fix.

## Correct

```ts
/**
 * Reads the workspace manifest from disk.
 * @param root Workspace root directory that owns the manifest.
 * @returns Parsed manifest with its declared schema version.
 */
const value = 1
```

```ts
/* Result of the operation. */
const value = 1
```

The first block names the behavior and each tag role within budget; the second stays free
  because a plain `/* */` block is not a JSDoc block and the gate only reads `/**` blocks.

## Incorrect

```ts
/**
 * Result of the operation.
 */
const value = 1
```

```ts
/**
 * Reads the workspace manifest.
 * @param props Props of the component.
 */
const value = 1
```

The first summary is the canonical placeholder (`summaryFlat`); the second `@param`
  description repeats its subject instead of explaining the role (`paramFlat`).

## Options

| Option | Rule default | Description |
| --- | --- | --- |
| `minParamWords` | `3` | Minimum content words of a `@param` description. |
| `minPropertyWords` | `2` | Minimum content words of a `@property` description. |
| `minReturnsWords` | `3` | Minimum content words of a `@returns` description. |
| `minSummaryWords` | `3` | Minimum content words of the block summary. |

Adopted through the package `disciplineRules` section with no options: the budgets run at
  the rule defaults listed above. The composed test overlay keeps this gate ON for the
  blocks that exist and relaxes the sibling `jsdoc/require-*` presence rules instead —
  cases are documented by their name and assertions. Consumer entries must declare the
  FULL option object: an `extras` record replaces the whole rule key.

## When to use it

- Every scope under the JSDoc contract, next to the vendor `jsdoc/*` family: presence
  without quality regresses to boilerplate.
- Public APIs and stores first: the tags are the contract surface readers rely on.

## When not to use it

- Codebases that do not require JSDoc at all: the gate presupposes blocks exist, so pair
  it with the `jsdoc/require-*` presence rules.
- Prose style beyond substance: grammar, wording and block form stay with the author and
  the other `jsdoc/*` form rules.

## References

- Related: `agentsctl/file-header` (header presence and shape),
  `agentsctl/docblock-continuation-indent` (wrap shape of the same blocks), the vendor
  `jsdoc/*` family (`jsdoc-sections.ts`: presence, alignment, tag names).
- Section: `src/sections/discipline-sections.ts` (`disciplineRules`).
- Mechanics: `src/utils/comments/jsdoc-quality.ts` (checker) with the `jsdoc-*` family
  (`jsdoc-parse.ts`, `jsdoc-checks.ts`, `jsdoc-budget.ts`, `jsdoc-prose.ts`,
  `jsdoc-constants.ts`).
