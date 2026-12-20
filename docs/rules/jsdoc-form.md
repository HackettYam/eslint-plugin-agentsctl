# `agentsctl/jsdoc-form`

JSDoc blocks keep their structural form: every line aligned and asterisk-prefixed, no empty
  blocks, no blank description lines, single asterisks on middle and closing lines, jsdoc
  shaped openers and no blank tag lines. The rule is the single owner of the seven
  structural checks the `eslint-plugin-jsdoc` form family provided — `check-alignment`,
  `require-asterisk-prefix`, `no-blank-blocks`, `no-blank-block-descriptions`,
  `no-multi-asterisks`, `no-bad-blocks` and `tag-lines` — ported verbatim at the composed
  house defaults, so ONE comment parse feeds all seven instead of one parse per rule.

## How it works

- Visits the `Program` once and reads every `Block` comment; the parse runs through the
  `comment-parser` tokenizer the vendor itself uses, so the line tokens match the vendor
  exactly.
- JSDoc-shaped comments (opener `/**`, exactly two asterisks) run the six interior checks;
  every other block comment runs the bad-block check over a normalized parse.
- The semantics are the vendor rules at the composed defaults: alignment `innerIndent: 1`,
  prefix mode `always` without a tag map, multi-asterisks with the markdown allowance off,
  tag-lines `never` with `startLines: 0` / `endLines: 0`.
- The `stringify` round trip is identity, so every fixer is a plain token mutation
  (`replaceTextRange` over the rebuilt text) and single-report loops mirror the vendor.
- The bad-block check keeps the vendor exemptions: ESLint directives and the
  TypeScript/LibreJS tag set (`ts-check`, `license`, ...) stay valid.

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
/* eslint-disable no-console */
const value = 1
```

The first block is aligned, prefixed and tag-tight; the second is a directive comment the
  bad-block check exempts.

## Incorrect

```ts
/**
* Prose without the asterisk prefix.
*/
const value = 1
```

```ts
/**
 *
 * @param plan The plan record.
 */
function handler(plan) {}
```

```ts
/**
 * Prose line.
 * @param plan The plan record.
 *
 * @returns Nothing.
 */
function handler(plan) {}
```

The first block reports `alignment` plus `asteriskPrefix`; the second reports
  `blankBlockDescription` (blank lines before tags); the third reports `tagLinesBetween`.

## Options

None. The seven vendor option surfaces collapse to the composed house defaults the preset
  already declared (the `always` tag-lines branches and the blank-block fixer were never
  part of the contract). Consumer entries declare the rule with severity only.

## When to use it

- Every scope under the JSDoc contract, replacing the seven `jsdoc/*` form rules at once:
  same findings, one parse, one section entry.
- Performance-sensitive gates: the vendor family parsed the same comment once per rule
  (~450 ms per pass on this corpus); the single-parse rule costs ~70 ms.

## When not to use it

- When a vendor form option is needed (per-tag `tag-lines` overrides, `allowWhitespace`
  markdown asterisks, `no-blank-blocks` auto-removal): the port pins the house defaults.
- Codebases without the JSDoc contract: the structural checks presuppose `/**` blocks.

## References

- Related: `agentsctl/jsdoc-quality` (prose substance of the same blocks),
  `agentsctl/docblock-continuation-indent` (wrap shape),
  `agentsctl/file-header` (header presence).
- Section: `src/sections/jsdoc-sections.ts` (the JSDoc contract, next to the vendor
  `jsdoc/*` presence and naming rules).
- Mechanics: `src/utils/comments/jsdoc-form-*` family — `jsdoc-form-run.ts` (dispatch),
  `jsdoc-form-parse.ts` (tokenization bridge), `jsdoc-form-scan.ts` (block scans),
  `jsdoc-form-shape.ts` (alignment + prefix), `jsdoc-form-blocks.ts` (blank and
  multi-asterisk checks), `jsdoc-form-bad-blocks.ts` (opener check), `jsdoc-form-types.ts`
  and the constants modules.
- Vendor sources ported: `eslint-plugin-jsdoc` `checkAlignment`, `requireAsteriskPrefix`,
  `noBlankBlocks`, `noBlankBlockDescriptions`, `noMultiAsterisks`, `noBadBlocks`,
  `tagLines`.
