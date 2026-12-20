# `agentsctl/no-raw-predicates`

Named conditions never write raw operators: a condition that deserves a name
  (`const isOver = ...`, a `isFoo`/`hasX` function, a getter) composes the predicate helpers
  of the project utils family (`isString`, `isNull`, `isGreaterThan`, ...), so the operator
  semantics live in ONE place. The rule maps each raw comparison to the exact helper — the
  semantics match the operator, including the footguns (`isRecord` excludes `null` where raw
  `typeof` accepts it).

## How it works

- Watches only named positions: declarator inits (`const isFoo = ...`), assignment right
  sides, concise arrow bodies, and the `return` of a predicate owner — a function with a
  predicate-style name (`is`/`has`/`can`/...), an annotated `: boolean` return or an ES
  getter. `if`/ternary/`case` tests and non-owner returns belong to
  `agentsctl/no-loose-conditionals` (no double report: extracting converges into the named
  init this rule watches).
- The walk unwraps parens and negations, then dispatches: a logical chain of exactly 2 parts
  over the SAME operand matching an endorsed combo reports once
  (`typeof x === 'object' && x !== null` → `isRecord(x)`); otherwise each part is walked.
- Atomic mappings: `x === null` / `x !== null` → `isNull(x)` / `!isNull(x)`,
  `x === undefined` → `isUndefined(x)`, `x == null` / `x != null` → `isNullish(x)` /
  `isDefined(x)`, `typeof x === '<kind>'` → `isString`/`isNumber`/`isBoolean`/`isFunction`/
  `isRecord`/`isBigInt`/`isSymbol` (`object` → `isRecord`), and the order operators →
  `isGreaterThan`/`isGreaterThanOrEquals`/`isLessThan`/`isLessThanOrEquals` over both
  operands.
- AUTO-FIXES only when the consumer declares `predicateBarrel`: the fix replaces the
  expression with the helper and merges or inserts the barrel import in its sorted group.
  Without a barrel the rule reports WITHOUT a fix (the helper would not resolve).
- A local binding that shadows the suggested helper name silences the report — the rewrite
  would recurse into that binding instead of the helper.

## Exemptions

- Generic `===`/`!==` equality against a literal or a discriminant const: TS
  aliased-discriminant narrowing lives in the operator, and `isEquals` would break it.
- `typeof x !== 'object'` (negating breaks the narrow) and `typeof x === 'undefined'`
  (typeof does not evaluate the operand — the undeclared-globals idiom; `isUndefined(x)`
  would throw on it).
- `in`, `instanceof`, truthiness tests, `.includes()` and loose equality beyond the nullish
  literals (`==`/`!=` with other operands) — no universal helper matches.
- `Array.isArray(x)` (canonical API) and files matching `ignoreFilePatterns` — the home of
  the helpers themselves.

## Correct

```ts
const isOver = isGreaterThan(value, LIMIT)
```

```ts
function run(value) {
  if (value === 'ready') return true
}
```

The first condition already composes a helper; the second compares inside an unwatched
  position (`if` test) against a literal, where the generic equality exemption applies.

## Incorrect

```ts
const isOver = value > LIMIT
```

```ts
const normalize = (value) => typeof value === 'string'
```

The first writes the order operator raw in a named init; the second writes a `typeof` check
  in a concise arrow body. Both fixes rewrite to `isGreaterThan(value, LIMIT)` and
  `isString(value)` when a barrel is declared.

## Options

| Option | Rule default | Description |
| --- | --- | --- |
| `predicateBarrel` | `null` | Where the helpers live: `{ entry }` (repo-relative, `index.js` form) plus optional `directoryFormPatterns` (directory-form importers). Without it the rule reports with no import autofix. |
| `ignoreFilePatterns` | `[]` | Glob patterns of files the rule skips entirely (the helpers' own home). |

The composed record in `src/sections/discipline-sections.ts` (`conditionalRules`) is plain
  `'error'` — no barrel, no ignores, so the rule reports without an autofix import until the
  consumer declares where its helper family lives. Consumer entries must declare the FULL
  option object: an `extras` record replaces the whole rule key.

## When to use it

- Codebases with a shared predicate utils family: operators get one home and conditions stay
  greppable.
- Together with `agentsctl/no-loose-conditionals`: that rule forces the name, this rule
  forces the helper behind it.

## When not to use it

- The helpers' own module: declare it in `ignoreFilePatterns`, or the family would report on
  itself.
- Config and tooling code that performs AST surgery — comparing
  `node.type === 'BinaryExpression'` IS the domain there (the package switches the rule off
  in `configExtras`), and the composed test overlay switches it off for fixtures too.

## References

- Related: `agentsctl/no-loose-conditionals` (the named positions it does not watch),
  `agentsctl/no-loose-declarations` (where the named conditions live).
- Section: `src/sections/discipline-sections.ts` (`conditionalRules`).
- Mechanics: `src/utils/conditions/walk*.ts` (state, dispatcher, report),
  `src/utils/conditions/suggestion-*.ts` (helper mapping) and
  `src/utils/imports/barrel.ts` (the fixer import).
