# `agentsctl/component-space-between`

Sibling components that share a source line are split onto their own lines. Two
  components glued together (`<Card /> <List />`) hide the structure of the tree, so
  the fix stacks them at the block indentation and adds a blank line when either side
  is multiline. Fixable.

## How it works

- Visits the children of every `JSXElement` and `JSXFragment`.
- A pair is two adjacent children that both open with a component name: PascalCase
  identifiers and member names (`<UI.Card />`) count; DOM tags, fragments, text and
  expressions do not.
- A pure-whitespace `JSXText` separator may sit between the two; the pair is packed
  when that separator holds no line break (a separator with `\n` already reads as
  stacked).
- Fixable (`whitespace`): the gap is replaced by a line break plus indentation (the
  parent indent plus two spaces), or by a blank line when either component spans
  several lines.
- The report message is `lineBreak`, raised on the second component of the pair.

## Correct

```tsx
const view = (
  <div>
    <Card />
    <List />
  </div>
)
```

```tsx
const view = (
  <div>
    <Card />

    <List />
  </div>
)
```

Both blocks already stack the siblings: a line break between them is the composed
  shape, and the blank line between multiline siblings is governed by
  `@stylistic/jsx-newline`.

## Incorrect

```tsx
const view = (
  <div>
    <Card /> <List />
  </div>
)
```

```tsx
const view = <Card><Header /><Body /></Card>
```

Both pairs share one line; the fix inserts the break (the second block splits at the
  block indentation inside `<Card>`'s children).

## Options

This rule takes no options: the split shape is fixed. The package `jsxRules` section
  (`src/sections/format-sections.ts`) composes it at `'error'` for every scope.

## When to use it

- Every `.tsx` composition: siblings read in blocks and reviews diff cleanly.
- Alongside `@stylistic/jsx-newline`, which owns the blank-line policy between
  stacked siblings.

## When not to use it

- Pairs that involve DOM tags, text or expressions: outside the rule by design.
- Trees without sibling components (single-child compositions): nothing to split.

## References

- Related: `@stylistic/jsx-newline` (blank-line policy between stacked siblings),
  `agentsctl/no-map-render` (the other `jsxRules` record).
- Section: `src/sections/format-sections.ts` (`jsxRules`).
- Mechanics: `src/utils/jsx/component-spacing-*.ts` (pair, text, lines and check).
