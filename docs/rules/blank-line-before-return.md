# `agentsctl/blank-line-before-return`

The `return` that closes a block is its last breath, so it does not stick to the code before
  it: a blank line separates the closing return from the previous statement in a function
  body, `if`, loop, `try`/`catch` or `case` block. A lone return has no gap to demand, and
  returns that do not close the block stay untouched. The gap is autofixable.

## How it works

- Visits `BlockStatement` and `SwitchCase`, and fires only when the LAST statement of the
  block is a `ReturnStatement` with a preceding statement.
- Reports `blankLine` when the gap between the previous statement's end and the return's own
  comment holds no blank line.
- The fix inserts the gap BEFORE the return's own leading comment when one exists (the
  comment travels with its return); otherwise before the return token.
- A same-line gap is rewritten as `\n\n`; a gap already on separate lines gets one `\n`.
- Takes no options and never touches a non-closing return.

## Correct

```ts
function run() {
  go()

  return 1
}
```

```ts
switch (value) {
  case 1:
    return 1
}
```

The first body breathes before its closing return; the `case` holds a lone return, so no
  gap is demanded.

## Incorrect

```ts
function run() {
  const value = compute()
  return value
}
```

```ts
switch (value) {
  case 1:
    go()
    return 1
}
```

Both closing returns are glued to the previous statement — in a function body and in a
  `case` — and both are fixed by inserting the blank line.

## Options

This rule takes no options: the closing return always gets its separating blank line.

## When to use it

- All product code: a block ends visibly instead of trailing into packed statements.
- Suites and hooks where the last return reads as the result of the block.

## When not to use it

- Files where returns are deliberately packed dense expressions and the air would dominate.
- Generated or machine-owned output where spacing is not hand-curated.

## References

- Related: `agentsctl/exports-footer` (the gap contract for export pairs),
  `@stylistic/padding-line-between-statements` (the generic statement padding).
- Section: `src/sections/format-sections.ts` (`layoutRules`).
- Mechanics: `src/utils/statements/blank-return.ts`.
- No vendor twin: the rule is local to this plugin.
