/**
 * Type shapes of the test speed budget family: the option surface of `vitest-speed-budget` and
 *  the resolved form with defaults applied. The defaults live in `speed-budget.ts`.
 * @file speed-budget-types.ts
 */

/**
 * Describes the options of `vitest-speed-budget` (per-run overrides of the
 *  contract defaults).
 */
export type VitestSpeedBudgetOptions = {
  /** Ceiling for INLINE literals in test files (default 500). */
  maxInlineTimeout?: number,

  /** EXACT budget for `test.timeout` in the config (default 500). */
  maxTimeout?: number,

  /** EXACT target for `test.slowTestThreshold` (default 300). */
  softTarget?: number,
}

/** Resolves the options with the contract defaults applied. */
export type ResolvedSpeedBudget = Required<VitestSpeedBudgetOptions>
