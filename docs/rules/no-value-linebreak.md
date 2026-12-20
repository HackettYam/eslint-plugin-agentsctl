# `agentsctl/no-value-linebreak`

A value starts on the line of its anchor: the text after `key:`, `=`, `return`, `...`, `{`
  (JSX) or a ternary operator stays glued to that line. A value that spans lines without a
  wrapping parenthesis must either go inline or be wrapped with `(` and `)` standing on their
  own lines, so the wrap reads as a visible decision and not as drifting indent. Both kinds
  of finding are autofixable.

## How it works

- Visitors: `VariableDeclarator`, plain object `Property` (`init`, non-shorthand,
  non-method), `TSTypeAliasDeclaration`, `ReturnStatement`, `SpreadElement`,
  `JSXExpressionContainer`, ternary branches and arrow expression bodies (block bodies skip).
- A break BESIDE the anchor is reported with its `noWrap*` message (`noWrap`,
  `noWrapDeclarator`, `noWrapReturn`, `noWrapSpread`, `noWrapType`) and the fix collapses the
  gap to one space.
- A multiline value with no break beside the anchor is reported `wrapValue` when its node
  type must wrap: `BinaryExpression`, `ConditionalExpression`, `LogicalExpression` and
  `MemberExpression` always; `CallExpression` and `AwaitExpression` only when the break
  falls inside their member chain.
- An existing wrap must hug cleanly — `(` and `)` on their own lines — reported `wrapLines`.
- Chains broken at their member part (`newline-per-chained-call`), breaks only inside call
  arguments and multiline JSX elements stay exempt.
- The break beside `=>` is owned by `@stylistic/implicit-arrow-linebreak`; arrow bodies are
  checked here only for the unwrapped span.

## Exemptions

- Member chains broken at their `.member()` steps, which `newline-per-chained-call` already
  formats canonically.
- Breaks inside call arguments of an otherwise inline value.
- Multiline JSX elements inside a container: only non-JSX spanning expressions must wrap.

## Correct

```ts
const total = items.reduce((sum, item) => sum + item, 0)

const label = { id: 'row-1' }
```

```ts
const ready = (
  isFirst &&
  isLast
)
```

Inline values start on the anchor line, and the spanning logical expression carries the
  clean paren wrap.

## Incorrect

```ts
const total =
  items.reduce((sum, item) => sum + item, 0)
```

```ts
const ready = isFirst &&
  isLast
```

The first breaks the line right after `=` (`noWrapDeclarator`, fixed to one space); the
  second spans lines without the wrap (`wrapValue`, fixed by adding the `(...)` pair).

## Options

This rule takes no options: the anchor rule and the paren-wrap rule are a fixed shape.

## When to use it

- All product code next to the house layout (operators at line start, canonical JSX).
- Diffs where a wrapped value should read as a deliberate structure, not as drift.

## When not to use it

- Codebases that let a width-based formatter reflow freely: the two authorities fight.
- Teams that prefer breaking after the anchor (`=` then the value on the next line) as their
  own convention.

## References

- Related: `agentsctl/blank-line-before-return` (the same layout family),
  `@stylistic/implicit-arrow-linebreak` (the arrow anchor), `newline-per-chained-call` (chain
  steps), `@stylistic/operator-linebreak` (operator side).
- Section: `src/sections/format-sections.ts` (`layoutRules`).
- Mechanics: `src/utils/values/linebreak-checks.ts` (visitors; guards in
  `linebreak-guards*.ts`, fixes in `linebreak-fixes.ts`, spans in `linebreak-span.ts`).
- No vendor twin: the rule is local to this plugin.
