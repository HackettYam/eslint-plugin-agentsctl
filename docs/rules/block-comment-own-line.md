# `agentsctl/block-comment-own-line`

A block comment never shares its line with code — neither before nor after it. A doc
  comment glued to an `import` or a trailing note after a statement both break the layout:
  the comment moves above, on its own line. Line comments (`//`) are another authority's
  business (`@stylistic/line-comment-position`), and a remaining line that holds only
  braces or whitespace is exempt padding.

## How it works

- Visits the `Program` once and walks every comment through `getAllComments()`.
- Only `Block` comments with a complete position shape are judged; line comments stay out.
- The line text before the comment opening and after the comment closing is stripped of
  whitespace and braces: any other remaining character is code sharing the line.
- Both sides are checked, so a comment glued after code and a comment followed by code on
  the same line report alike, with message `sharedLine`.
- The fix inserts the missing newline on the offending side (before the comment opening,
  after the comment closing, or both), moving the comment to its own line. Fixable:
  `whitespace`.

## Exemptions

- Line comments (`//`): their position is governed by the vendor
  `@stylistic/line-comment-position` rule, not by this one.
- Braces-only lines: a remaining line of whitespace and `{`/`}` characters only is not
  code — the JSX container padding (`{/* ... */}`) and inline brace frames stay valid.

## Correct

```ts
/** Anchors the stage of the slide. */
const FIRST = 1
```

```tsx
<section>
  {/* The container braces are exempt padding, not shared code. */}
</section>
```

The first comment owns its line with the code below it; the JSX container keeps the
  braces-only padding, which the scan never counts as code.

## Incorrect

```ts
import { foo } from 'bar' /* The doc comment glued to its import. */
```

```ts
/* Boundary note. */ const value = 1
```

The first comment sits after code on its line (the doc-glued-to-import case) and the
  second before it; the fix moves each comment to its own line on the offending side.

## Options

This rule takes no options: the own-line contract and the braces-only padding exemption
  are fixed in the source.

## When to use it

- Every scope that writes doc comments: the comment lands above its subject, where
  readers and diff tools expect it.
- Together with the JSDoc family: those rules judge the block interior, this one its
  position.

## When not to use it

- Styles that deliberately keep trailing `//` notes inline: line comments are out of this
  rule's scope, so they never report here.
- Generated code where the emitter prints inline block comments: the findings need an
  emitter change, not a layout patch.

## References

- Related: `agentsctl/docblock-continuation-indent` (interior wrap of the same blocks),
  `agentsctl/file-header` (the header docblock of every file), the vendor
  `@stylistic/line-comment-position` (line comments).
- Section: `src/sections/format-sections.ts` (`layoutRules`).
- Mechanics: `src/utils/comments/block-comment.ts` (checker and fix) with
  `block-comment-shape.ts` (sides and shape).
