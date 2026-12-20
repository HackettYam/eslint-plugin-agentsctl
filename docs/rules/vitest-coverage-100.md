# `agentsctl/vitest-coverage-100`

A vitest or vite config that declares coverage fixes the COMPLETE contract: a non-empty
  literal `include` (the covered layer stays explicit), `thresholds` with all four metrics
  at exactly 100, and a literal `exclude` holding only allowlisted entries. Hiding a layer
  turns coverage off even in the report, so the exclusion allowlist is public. Thresholds
  never ratchet down. The rule reports the offending nodes; it never edits code.

## How it works

- Gated by filename: only `vitest.config.ts` and `vite.config.ts` basenames run the walk.
- Visits the `Property` named `test` and reads its value: an imported or spread block is
  not statically verifiable, so with `requireBlock` it reports `coverageBlockRequired`
  (without the option the ratchet stays pending and the config passes).
- Inside an inline `test.coverage`: `include` must exist, be a non-empty literal array
  (spreads, imports or holes report `includeLiteral`) and keep every glob of
  `includeRequired` (`includeScope` per missing glob).
- `thresholds` must exist (`thresholdsRequired`), declare all four metrics — `branches`,
  `functions`, `lines`, `statements` (`metricRequired`) — and hold the exact numeric
  literal 100 (`metricNot100`, a string `'100'` included).
- `exclude` is checked only when `allowExclude` is declared: a non-literal array reports
  `excludeLiteral`, and every entry outside the allowlist reports `excludeForbidden`.
- The rule never auto-fixes: findings anchor on the offending nodes.

## Correct

```ts
export default {
  test: {
    coverage: {
      include: ['src/**'],
      thresholds: { branches: 100, functions: 100, lines: 100, statements: 100 },
    },
  },
}
```

```ts
export default {
  test: {
    coverage: {
      exclude: ['**/gen.ts'],
      include: ['src/**'],
      thresholds: { branches: 100, functions: 100, lines: 100, statements: 100 },
    },
  },
}
```

The first block declares the full contract; the second adds an `exclude` entry the
  consumer allowed through `allowExclude`.

## Incorrect

```ts
export default {
  test: {
    coverage: {
      include: ['src/**'],
      thresholds: { branches: 90, functions: 100, lines: 100, statements: 100 },
    },
  },
}
```

```ts
export default {
  test: {
    coverage: {
      include: [...BASE],
      thresholds: { branches: 100, functions: 100, lines: 100, statements: 100 },
    },
  },
}
```

The first block ratchets `branches` down to 90 (`metricNot100`); the second spreads the
  include, so the covered layer is no longer inspectable (`includeLiteral`).

## Options

| Option | Rule default | Description |
| --- | --- | --- |
| `allowExclude` | unset | Allowlisted `coverage.exclude` globs; without the option the exclude check does not run. |
| `includeRequired` | `[]` | Globs the declared `include` must keep, so the covered layer never shrinks silently. |
| `requireBlock` | `false` | Makes the inline `test.coverage` block mandatory on every gated config. |

Adopted through the package `testContractRules` section the record is plain `error`, so
  the exclude check stays off and the block stays optional; the package's own self-lint
  extras (`configExtras` in `src/presets.ts`) compose
  `{ allowExclude: ['**/__tests__/**', '**/test-utils.ts'], requireBlock: true }`. Consumer
  entries must declare the FULL option object: an `extras` record replaces the whole rule
  key.

## When to use it

- Any package running coverage with a 100 claim: the config cannot narrow the contract.
- Compositions that need a public exclusion allowlist instead of hidden layer drops.

## When not to use it

- Suites that legitimately run below 100: the thresholds never ratchet down, so a partial
  claim cannot be declared.
- Configs that build `test` dynamically: without `requireBlock` the rule stays silent on a
  non-inline block; with it the config must go inline.

## References

- Related: `agentsctl/vitest-speed-budget` (the same config gate family),
  `agentsctl/no-skipped-tests` and `agentsctl/test-colocation` (the suite contract the
  claim covers).
- Section: `src/sections/test-sections.ts` (`testContractRules`).
- Mechanics: `src/utils/tests/coverage-contract.ts` (with `coverage-metrics.ts`,
  `coverage-literals.ts`, `coverage-object.ts` and `coverage-constants.ts`).
