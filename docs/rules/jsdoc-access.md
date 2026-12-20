# `agentsctl/jsdoc-access`

Access-control tags stay single and valid: every `@access` tag names exactly one valid
  level, the generic tag never combines with the specific access-control tags and at most
  one access-control tag lives in a block. The rule owns the `eslint-plugin-jsdoc`
  `check-access` checks ported verbatim at the composed house defaults, and it shares the
  `jsdoc-model` comment cache with the other ported rules so the block is parsed once per
  lint pass.

## How it works

- Visits the `Program` once and reads every `Block` comment through the shared
  `jsdoc-model` cache: the block comments parse once through the vendor tokenizer
  (`parseComment` of `@es-joy/jsdoccomment`) and the entries are reused by the other
  ported JSDoc rules of the same pass.
- For every `@access` tag (the canonical name, resolved through the TypeScript alias
  table), the tag content — name plus description, trimmed — must be exactly one of
  `package`, `private`, `protected` or `public`; anything else reports `missingLevel`.
- When the block carries `@access` AND any of the four specific access-control tags, the
  two shapes are redundant: `combinedTags`.
- When more than one access-control tag of either shape appears in one block
  (`@access private` + `@access public`, or `@private` + `@public`), the block is
  ambiguous: `multipleTags`.
- The findings anchor like the vendor report: with a tag, at the tag line (comment start
  line plus the zero-based source line, column zero); without a tag, at the comment node.

## Built-in exemptions

- None: no option surface at the house defaults (the vendor `settings.jsdoc` extensions —
  `tagNamePreference`, custom access levels — are not configured anywhere in the platform).

## Correct

```ts
/**
 * The keeper keeps the value.
 * @access private
 */
function keeper() {}
```

```ts
/**
 * The keeper keeps the value.
 * @protected
 */
function keeper() {}
```

## Incorrect

```ts
/**
 * The keeper keeps the value.
 * @access
 */
function keeper() {}
```

```ts
/**
 * The keeper keeps the value.
 * @access private
 * @private
 */
function keeper() {}
```

```ts
/**
 * The keeper keeps the value.
 * @private
 * @public
 */
function keeper() {}
```

The first block names no level; the second combines the generic tag with a specific one;
  the third carries two specific access-control tags in one block.

## When it fits

- Platform sources where the access-control tags are documentation of real visibility
  boundaries: one tag, one level, one block.
- Does not fit files where the access tags are intentionally decorative or the consumer
  resolves them per-project: keep the vendor rule with `settings.jsdoc` extensions there
  instead.
