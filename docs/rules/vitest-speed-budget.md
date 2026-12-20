# `agentsctl/vitest-speed-budget`

The suite declares its duration budget: the vitest or vite config fixes `testTimeout` and
  `slowTestThreshold` inline with the exact contract value (500 ms of hard ceiling, 300 ms
  of TDD goal by default), since an imported block stops being verifiable. In test files,
  every explicit per-case budget — a numeric third argument, a `{ timeout }` object or a
  `vi.setConfig` call — cannot pass the ceiling as a bare magic literal: sanctioned budgets
  live in the shared `DurationMs` contract. The rule never edits code.

## How it works

- Gated by file: vitest/vite config basenames declare the budget block; test-scoped files
  (`.test.`, `.spec.`, `__tests__/`, `tests/`) gate the explicit budgets.
- Config mode visits the `Property` named `test`: a non-inline block reports
  `budgetBlockRequired`; otherwise `testTimeout` must equal `maxTimeout` and
  `slowTestThreshold` must equal `softTarget` (missing keys report `<key>Required`, other
  values — a string included — report `<key>Budget`).
- Test mode visits `CallExpression`: a `vi.setConfig({...})` call checks the timeout keys
  `timeout`, `testTimeout` and `hookTimeout` of its object argument.
- Frame callees (the shared receiver set: `it`, `test`, `bench`, `describe`, `suite`,
  `ctx`, `context`, `t`, `task`, one level of chaining included, as in
  `test.each(rows)(...)`) check every object argument and every numeric literal from the
  third argument on.
- A literal above `maxInlineTimeout` reports `budgetExceeded`; a non-literal budget (a
  `DurationMs` member) is the sanctioned form and stays clean.
- The rule never auto-fixes.

## Correct

```ts
export default {
  test: { slowTestThreshold: 300, testTimeout: 500 },
}
```

```ts
it('drains the queue', helper, DurationMs.HalfSecond)
```

The config declares the exact contract budget; the frame budget is a member of the shared
  `DurationMs` contract, so no magic literal bypasses the gate.

## Incorrect

```ts
it('drains the queue', helper, 8000)
```

```ts
export default {
  test: { slowTestThreshold: 400, testTimeout: 500 },
}
```

The frame passes a bare `8000` ms literal over the default 500 ceiling
  (`budgetExceeded`); the config ratchets the TDD goal to 400 (`slowTestThresholdBudget`).

## Options

| Option | Rule default | Description |
| --- | --- | --- |
| `maxInlineTimeout` | `500` | Hard ceiling an explicit per-case budget literal may not pass. |
| `maxTimeout` | `500` | Exact `test.testTimeout` the config must declare inline. |
| `softTarget` | `300` | Exact `test.slowTestThreshold` the config must declare inline (the TDD goal). |

Adopted through the package `testContractRules` section the record is plain `error`, so
  the contract defaults apply (`maxTimeout: 500`, `softTarget: 300`,
  `maxInlineTimeout: 500`). Consumer entries must declare the FULL option object: an
  `extras` record replaces the whole rule key.

## When to use it

- Suites with a speed objective: slow cases surface at the config or the frame, not in CI
  folklore.
- Monorepos where one slow suite multiplies across packages and workers.

## When not to use it

- Real-time suites that legitimately sleep for seconds: raise the contract through the
  FULL option object, or leave the rule out — per-case magic literals never validate it.
- Configs that intentionally share one `test` object from a constant: the gate demands the
  block inline, so the sharing pattern must go.

## References

- Related: `agentsctl/vitest-coverage-100` (the same config gate),
  `agentsctl/no-skipped-tests` (shares the receiver constants).
- Section: `src/sections/test-sections.ts` (`testContractRules`).
- Mechanics: `src/utils/tests/speed-budget.ts` (with `speed-values.ts`, `speed-frames.ts`,
  `speed-config.ts` and `speed-constants.ts`).
