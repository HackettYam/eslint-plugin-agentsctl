# `agentsctl/no-loose-declarations`

A logic file never declares module-level constants or types: those live in the dedicated
  files of the family directory (`types.ts` / `constants.ts`, the `*-types.ts` /
  `*-constants.ts` variants, or the `contracts` of the scope) and reach the logic file through
  imports, as contracts shared by scope or family. Function and class values are exempt —
  they are the helpers of the family and stay in the family module. The move is reported,
  not autofixed.

## How it works

- One `Program` walk inspects each top-level statement, including the declaration inside a
  named export; `export default` is skipped.
- A `const` declarator whose init is absent or is NOT a function or class value (arrow,
  function expression, call or class expression) is a loose constant, reported `moveConstant`
  — one report per declarator.
- `type` / `interface` / `enum` declarations are loose types, reported `moveType`.
- Files whose path matches the `declarationFilePatterns` globs skip the rule entirely.
- Never auto-fixes: the constant or type moves to its dedicated file and is imported back.

## Exemptions

- Function and class values: arrow, function expression, class expression and helper-call
  inits stay in the family module.
- `export default` and re-exports (a named export without a declaration): nothing inline to
  check.
- Dedicated files by glob (the defaults are listed under Options).

## Correct

```ts
// constants.ts — a dedicated file: module constants are its whole job.
export const MAX_RETRIES = 3
```

```ts
// run.ts — a family module: function values stay home.
export const run = (retries: number): number => retries
```

In the dedicated file the constant is the deliverable; in the logic file only the function
  value survives.

## Incorrect

```ts
// run.ts — a logic file: the constant belongs to `constants.ts` and is imported.
export const MAX_RETRIES = 3
```

```ts
// run.ts — a logic file: the type belongs to `types.ts` (or the scope contracts).
export type RetryPolicy = 'fixed' | 'exponential'
```

The same declarations placed in a logic file are reported `moveConstant` and `moveType`.

## Options

| Option | Rule default | Description |
| --- | --- | --- |
| `declarationFilePatterns` | `DEFAULT_PATTERNS` | Globs of dedicated files the rule skips. |

The composed `declarationRules` section enables the rule WITHOUT options, so the built-in
  dedicated-file list applies: `**/constants.ts`, `**/*-constants.ts`, `**/types.ts`,
  `**/*-types.ts`, `**/*-type.ts`, `**/contract.ts`, `**/contracts.ts`, `**/*-contract.ts`,
  `**/*-contracts.ts`, `**/contracts/**`, `**/routes/**` (TanStack file-route
  contracts), `**/*-copy.ts`, `**/*-prompt.ts` and `**/i18n/**`. Consumer entries must
  declare the FULL option object: an `extras` record replaces the whole rule key.

## When to use it

- Family-layout codebases where one file equals one responsibility.
- Shared domains whose constants and types must stay auditable in one place per family.

## When not to use it

- Test files and fixtures: the composed test overlay switches the rule off.
- Config and tooling modules whose module constants ARE the declarative content: the
  package's own `configExtras` turns the rule off there.

## References

- Related: `agentsctl/max-definitions-per-file` (how much a module may hold),
  `agentsctl/no-magic-string` (values versus named constants), `agentsctl/english-content`
  (where copy may live).
- Section: `src/sections/discipline-sections.ts` (`declarationRules`).
- Mechanics: `src/utils/declarations/loose.ts` (split into `loose-check.ts`,
  `loose-predicates.ts` and `loose-defaults.ts`).
- No vendor twin: the rule is local to this plugin.
