# `agentsctl/no-loose-conditionals`

Conditions get names: an inline comparison used as the test of an `if`, ternary or `case` —
  or handed back by a `return` — is extracted into a named local or a predicate function, so
  the condition is documented where it is read and repeated comparisons converge into one
  name. The endorsed definition site is a predicate function
  (`const isFoo = (bar: string) => bar === 'foo'`), whose own returns stay free.

## How it works

- Watches `IfStatement.test`, `ConditionalExpression.test`, `SwitchCase.test` (the
  `switch (true)` idiom) and `ReturnStatement.argument`.
- The walk descends through logical chains (`&&` / `||`), negations and transparent wrappers
  (parentheses, TS casts, `ChainExpression`); a comparison nested inside ANOTHER comparison
  or inside a function body stops the traversal.
- Test positions report `loose` per comparison; return positions report `returnLoose` once
  per statement.
- In returns the walk never crosses a function boundary: the body of a predicate callback is
  the endorsed pattern, not a finding.
- Reports only: naming the condition is a design decision, so there is no autofix.

## Exemptions

- Loop tests (`for` / `while` / `do-while`): extracting a re-evaluated condition into a
  `const` would freeze it and change semantics.
- Return owners that already name the condition: predicate-style names (`isFoo`, `hasX`,
  `can…`, `should…`, `needs…`, `matches`, `equals`, …), a `: boolean` return annotation, or a
  getter (the accessor is the condition name).
- Files matching one of the `ignoreFilePatterns` globs.

## Correct

```ts
const expire = (): void => {
  const isExpired = deadline < Date.now()

  if (isExpired) reset()
}
```

```ts
const hasStock = (item: Item): boolean => item.stock > 0
```

The named local documents the condition before the `if`; the predicate function owns its
  comparison and its name.

## Incorrect

```ts
if (count > limit) drain()
```

```ts
const rank = (value: number) => {
  return value > threshold
}
```

The bare test is reported `loose`; the return hands back a comparison from a non-predicate
  owner (`rank`, with no `: boolean` annotation) and is reported `returnLoose`.

## Options

| Option | Rule default | Description |
| --- | --- | --- |
| `ignoreFilePatterns` | `[]` | Globs of files the rule skips entirely. |

The composed `conditionalRules` section enables the rule WITHOUT options, so no file is
  ignored by default. Consumer entries must declare the FULL option object: an `extras`
  record replaces the whole rule key.

## When to use it

- Domain logic where conditions encode decisions: pricing, permissions, filters.
- Codebases where the same comparison repeats and must converge into one name.

## When not to use it

- Loop-heavy code: loop tests are exempt by design, so the rule adds nothing there.
- Expression-dense DSL-style files; scope them out with `ignoreFilePatterns` instead of
  naming every comparison.

## References

- Related: `agentsctl/no-raw-predicates` (the conditional-family neighbor),
  `code-complete/no-complex-conditionals` (the vendor cap on conditional size),
  `agentsctl/no-loose-declarations` (where a module-level named condition must live).
- Section: `src/sections/discipline-sections.ts` (`conditionalRules`).
- Mechanics: `src/utils/conditions/owner.ts` (predicate owners) and
  `src/utils/conditions/test-walk.ts` (the comparison walk).
- No vendor twin: the rule is local to this plugin.
