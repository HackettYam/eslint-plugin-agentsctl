# `agentsctl/merge-destructuring`

Consecutive declarations destructured from the same source object merge into one declaration:
  `const { cols } = options` followed by `const { rows } = options` becomes
  `const { cols, rows } = options`. The statements describe one read of the object, and two
  lines say it twice. Patterns that cannot merge safely break the run instead of being
  rewritten.

## How it works

- Visits `VariableDeclaration` and anchors a run on it: a single declarator whose binding is
  an `ObjectPattern` and whose init is a plain identifier source.
- The run grows over the consecutive statements of the same body while the declarations keep
  the same `kind` (`const`/`let`/`var`), the same source identifier and a comment-free gap.
- Mergeable properties only: no type annotation on the declarator, no `RestElement` in the
  pattern, and no duplicated key across the run — the first violation cuts the run.
- A run longer than one declaration reports once on the anchor, message
  `splitDestructuring`.
- AUTO-FIXES: replaces the range from the anchor start to the last declaration end with the
  merged declaration. Up to 3 props stay inline (`{ a, b, c }`); 4+ wrap one per line with a
  trailing comma and cascading indent.

## Exemptions

- Different sources, mixed kinds, a comment between the declarations or any other statement
  in between cut the run (no report).
- Patterns with a rest element, a type annotation or a duplicate key are not rewritten.
- Non-object bindings (`const x = options`) and call sources (`const { a } = getOptions()`)
  never anchor a run.

## Correct

```ts
const { cols } = options
const { rows } = table
```

```ts
const { cols, rows } = options
```

The first block reads two different sources, so no run exists; the second is already the
  merged form the rule demands.

## Incorrect

```ts
const { cols } = options
const { rows } = options
```

```ts
const { rows } = options
const { cols } = options
const { depth } = options
```

Both runs destructure the same source object twice (or three times) on consecutive lines;
  the fix collapses each run into a single declaration.

## Options

This rule takes no options: the merge shape and the 3-prop inline ceiling are fixed by the
  rule itself. The composed record in `src/sections/discipline-sections.ts`
  (`declarationRules`) is plain `'error'`, so consumer entries keep that shape.

## When to use it

- Any codebase that destructures bodies: the merged form is the natural diff unit.
- Together with `agentsctl/prefer-param-destructuring`, which puts the first destructuring
  of a parameter at the top of the function body.

## When not to use it

- Repositories that intentionally keep one property per line for blame granularity (the rule
  would rewrite that layout on every lint run).

## References

- Related: `agentsctl/no-param-destructuring` (destructuring lives in the body, not the
  signature), `agentsctl/prefer-param-destructuring` (the body declares repeated fields
  once).
- Section: `src/sections/discipline-sections.ts` (`declarationRules`).
- Mechanics: `src/utils/declarations/merge-run-*.ts` (run continuity, props, merge plan).
