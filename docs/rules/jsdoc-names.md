# `agentsctl/jsdoc-names`

Tag and parameter documentation stays consistent: `@param` and `@property` names match the
  real signature entries, dotted paths follow declared roots, tag names are valid and
  preferred, `@template` names are used, empty-expected tags stay empty and inline tags are
  escaped in prose. The rule owns the six remaining `eslint-plugin-jsdoc` checks ported
  verbatim at the composed house defaults — `check-param-names`, `check-property-names`,
  `check-tag-names`, `check-template-names`, `empty-tags` and `escape-inline-tags` — and it
  shares the `jsdoc-model` comment cache with the other ported rules so the block is parsed
  once per lint pass.

## How it works

- Visits every node and claims its attached `Block` comment (first claim wins, the vendor
  iteration shape); the unclaimed remainder runs once at `Program:exit` with a `null` node,
  so floating blocks are checked without a signature to match against.
- The `@param` check claims on its own node-gated set (the vendor flat-visitor contexts:
  `ArrowFunctionExpression`, `FunctionDeclaration`, `FunctionExpression`,
  `TSDeclareFunction`, `TSMethodSignature` and the function-typed `TSPropertySignature`),
  independent of the comment claim above — an export wrapper visited before its
  declaration never consumes the comment, so `export function`/`export const` members are
  checked exactly like the bare declarations.
- The `@param` family compares the tag names against the visited function parameters:
  renamed parameters report `paramNameExpected`/`paramNamesExpected`, unmatched extras
  report `paramExtra` (with a remove suggestion), destructured parameters expect a dotted
  path per binding and missing or extra path segments report
  `paramMissingProperty`/`paramExtraProperty`; dotted paths declared before their real
  parameter or with a mismatched root report `paramPathBeforeReal`/`paramPathRootMismatch`.
- The `@property` family runs the same path discipline over declared entries: a path
  before the first real property or a root that names another property reports
  `propertyPathBeforeReal`/`propertyPathRootMismatch`, and a repeated full name reports
  `duplicate`.
- The tag family runs with the typed flip ALWAYS on (the house default): unknown tags
  report `tagInvalidName`, non-preferred aliases report `tagPreferenceReplace` (the fixer
  renames the tag), and tags the type system makes redundant report
  `tagRedundantTyped`/`tagRedundantOutsideDeclare`/`tagRedundantWithoutName` — access
  releases on class members, ambient-context-only tags outside `declare`/`.d.ts` scopes
  and `@template` without a name included.
- The `@template` family reports every template name that the block or its attached
  declaration never uses: `templateNotInUse`.
- The empty-tags family reports content-bearing tags whose contract is an empty tag
  (`tagShouldBeEmpty`) and collapses the fixer to the bare tag.
- The escape family scans prose for unescaped `@link`-shaped references and reports
  `inlineTagEscape` with the three escape alternatives; inline tags with unknown names
  report `inlineTagInvalidName`.
- The findings anchor like the vendor report: with a tag, at the tag line (comment start
  line plus the zero-based source line, column zero); without a tag, at the comment node.
- The fixers mutate a CLONE of the parsed block (the `stringify` round trip is identity),
  so the shared model cache is never corrupted by a fix pass.

## Built-in exemptions

- None: no option surface at the house defaults (the `typed` mode is pinned ON, and the
  vendor `settings.jsdoc` extensions — `tagNamePreference`, `structuredTags`, `jsxTags` —
  are not configured anywhere in the platform).

## Correct

```ts
/**
 * The keeper keeps the value.
 * @param first The first value.
 * @returns The kept value.
 */
function keeper(first) {
  return first
}
```

```ts
/**
 * The keeper keeps the value.
 * @template T
 * @param {T} first The first value.
 */
function keeper(first) {
  return first
}
```

```ts
/**
 * The keeper keeps the value.
 * @ignore
 */
function keeper() {}
```

## Incorrect

```ts
/**
 * The keeper keeps the value.
 * @param First The first value.
 */
function keeper(first) {}
```

```ts
/**
 * The keeper keeps the value.
 * @param first.root The root.
 * @param other.root The other root.
 */
function keeper(first) {}
```

```ts
/**
 * The keeper keeps the value.
 * @public
 */
function keeper() {}
```

```ts
/**
 * The keeper keeps the value.
 * @ignore Has content.
 */
function keeper() {}
```

The first block renames the parameter; the second declares two dotted paths with
  mismatched roots; the third carries an access release the type system makes redundant;
  the fourth puts content on an empty-expected tag.

## Vendor divergence (documented)

- One cosmetic divergence was measured against the vendor on the 38-snippet differential
  corpus (2 of 42 findings): when consecutive redundant tags with EMPTY descriptions are
  reported, the vendor anchors them all at the first tag's line. ESLint normalizes fixes
  eagerly at report time, so the vendor's removal fixer runs right there — `removeTag`
  splices the SHARED block lines and renumbers them before the next report anchors, and
  the following tags inherit the shifted line.
- The house rule anchors per-tag: the fixers mutate a clone of the block, so the shared
  model cache is never corrupted mid-pass. Message texts and fix outputs are identical;
  only the reported line of the collapsed vendor cases moves back to its own tag.
- On the 500-file package source corpus the divergence never fires: 0 findings on both
  engines, 0 mismatches.

## When it fits

- Platform sources under the JSDoc contract: one rule replaces the six vendor checks at
  once — same findings, one parse, one section entry.
- Performance-sensitive gates: the six vendor rules cost ~1.3 s per pass on the package
  corpus, the single-parse rule ~0.9 s.

## When not to use it

- When a vendor option is needed (a `tagNamePreference` archive, `structuredTags`
  extensions, `jsxTags`, or `enableFixer: false` per check): the port pins the house
  defaults.
- Codebases without the JSDoc contract: the checks presuppose typed `/**` blocks.

## References

- Related: `agentsctl/jsdoc-form` (structural form of the same blocks),
  `agentsctl/jsdoc-access` (access-control tags), `agentsctl/jsdoc-quality` (prose
  substance), `agentsctl/docblock-continuation-indent` (wrap shape).
- Section: `src/sections/jsdoc-sections.ts` (the JSDoc contract of every scope).
