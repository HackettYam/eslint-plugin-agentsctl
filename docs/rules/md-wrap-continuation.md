# `agentsctl/md-wrap-continuation`

Every wrapped markdown paragraph indents its continuation lines under the parent line:
  list items align at the list content column and plain paragraphs wrap two blanks deeper.
  A wrap stays a deliberate one instead of a broken flush line, and blockquote `>` markers
  never count as indent. The rule runs inside the `@eslint/markdown` dialect
  (`markdown/gfm`) and mirrors `agentsctl/docblock-continuation-indent`, which applies the
  same shape to docblocks.

## How it works

- Runs on the markdown AST: each `paragraph` node with a position span is translated into
  the wrap family shape.
- Single-line paragraphs never report: there is no wrap to check.
- The required indent is the maximum of the paragraph's own content column (list-item
  alignment) and the parent line's raw indent plus two blanks (plain paragraphs wrap
  deeper).
- The content column skips leading blanks AND blockquote `>` markers, so a quoted line
  measures at the quote content column the paragraph itself starts at.
- Every continuation line below the required indent reports `brokenWrap` with the source
  line number, the found column and the expected one; the report anchors to the paragraph
  node and there is no fix.

## Correct

```md
Plain paragraph wraps its continuation lines
  two blanks deeper than the parent line start.
```

```md
> Blockquote paragraph wraps its continuation lines
> aligned with the quote content column.
```

The plain paragraph wraps two blanks beyond its parent indent; the blockquote continuation
  aligns at the quote content column because the `>` markers are stripped before measuring.

## Incorrect

```md
Wrapped paragraph opens with a sentence piece
flush another line keeps the sentence broken.
```

```md
- First list item wraps its sentence
and the continuation stays flush at the marker column.
```

Both paragraphs carry a flush continuation: the plain one needs two blanks beyond the
  parent indent, and the list item needs alignment at its own content column.

## Options

This rule takes no options: the two-blank plain-paragraph contract and the list content
  column are fixed in the source.

## When to use it

- Documentation scope under the markdown dialect: the rule-adjacent `.md` files of the
  consumer composition (in the adopted section, the platform tree plus the root-level
  markdown files).
- Together with `agentsctl/max-file-lines` (same section): the wrap contract keeps the
  wrapped shape while the budget caps the file length.

## When not to use it

- Documents that never soft-wrap (one sentence per line): single-line paragraphs never
  report, so the gate gains nothing there.
- Trees the consumer composition keeps out of the markdown scope: the rule only sees the
  files its hosting block feeds it.

## References

- Related: `agentsctl/docblock-continuation-indent` (the docblock twin),
  `agentsctl/max-file-lines` (the same markdown section scope), the vendor
  `@eslint/markdown` content rules of the same section, whose dialect block feeds the AST
  this rule walks.
- Section: `src/sections/markdown-sections.ts` (`markdownRules`).
- Mechanics: `src/utils/md/paragraph-wrap.ts` (barrel) with `wrap-span.ts` (the indent
  formula), `wrap-columns.ts` (the content columns) and `wrap-check.ts` (the findings).
