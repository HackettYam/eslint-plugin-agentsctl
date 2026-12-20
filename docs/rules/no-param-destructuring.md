# `agentsctl/no-param-destructuring`

Declared functions receive the whole parameter and destructure inside the body
  (`function X(props: XProps) { const { a } = props }`), never in the signature. The
  signature keeps one stable binding per parameter — the name survives refactors of the
  destructured keys — while arrows (inline callbacks) stay outside the contract.

## How it works

- Visits `FunctionDeclaration` and `FunctionExpression` nodes (object and class methods
  included); arrow functions are outside the contract, and ambient `declare function`
  signatures are never visited.
- Detects `ObjectPattern` and `ArrayPattern` parameters, including patterns wrapped in a
  default assignment (`{ a } = {}`).
- Reports the first destructured pattern with the `destructured` message, and the attached
  fix rewrites EVERY destructured parameter of the signature at once.
- The fix names each parameter from its type annotation (`ViewProps` becomes `props`,
  `Alpha` becomes `alpha`), uses `args` for array patterns, appends a numeric suffix
  (from `2`) on collision, keeps annotations and defaults, and inserts the destructuring
  declarations at the top of the body.
- Without a block body the report carries no fix.
- Fixable (`code`), type `suggestion`.

## Correct

```ts
function View(props: ViewProps) {
  const { open } = props
  return open
}
```

```ts
const View = ({ open }: ViewProps) => open
```

The first block receives the whole param and destructures at the top of the body — the
  endorsed shape; the second is an arrow, which stays outside the contract.

## Incorrect

```ts
function View({ open }: ViewProps) {
  return open
}
```

```ts
function pair([first, second]) {
  return first
}
```

Signature destructuring reports on both; the fixer rewrites the first to a `props` param
  plus the body declaration, and the array pattern to an `args` param with the
  `[first, second]` binding inside the body.

## Options

This rule takes no options: any destructured parameter of a declared function reports, and
  the whole-param rewrite is the built-in fix. The package `declarationRules` section
  (`discipline-sections.ts`) composes the rule bare at `'error'`.

## When to use it

- All product code: one binding per parameter keeps the call surface stable while the
  destructured keys evolve.
- React components and controllers: it pairs with `agentsctl/prefer-param-destructuring`,
  which collapses repeated prop reads into one body destructuring.

## When not to use it

- Codebases committed to signature destructuring: adopting the rule means migrating every
  declared function (the fixer makes the migration mechanical, but it is repo-wide).
- Throwaway scripts and scratch files: the contract buys nothing where signatures are
  disposable.

## References

- Related: `agentsctl/prefer-param-destructuring` (the mirror: repeated reads collapse into
  one destructuring), `agentsctl/merge-destructuring` (consecutive destructurings merge)
  and the core `prefer-destructuring` (the vendor surface pushing the body-side idiom).
- Section: `src/sections/discipline-sections.ts` (`declarationRules`).
- Mechanics: `src/utils/params/check.ts` (detection in `destructured.ts`, fix in `fix.ts`,
  name choice in `param-name.ts`).
