/**
 * Documents the test SPEED budget family (`vitest-speed-budget`): the vitest/vite config
 *  declares the budget INLINE - exact `test.testTimeout` (hard operating ceiling; default 500)
 *  and exact `test.slowTestThreshold` (TDD target; default 300). This module resolves the rule
 *  options (contract defaults applied) and the scope gate (vitest/vite configs plus test
 *  files). The config block lives in `speed-config.ts`; EXPLICIT per-case budgets in
 *  `speed-values.ts` and `speed-frames.ts`.
 * @file speed-budget.ts
 */

import { isVitestConfigFile } from './coverage-contract.js'
import type {
  ResolvedSpeedBudget,
  VitestSpeedBudgetOptions,
} from './speed-budget-types.js'
import { SPEED_BUDGET_DEFAULTS } from './speed-constants.js'
import { isTestScopedFile } from './test-file.js'

/**
 * Resolves the rule options, filling every missing field with the contract
 *  default.
 * @param raw Partial options supplied by the rule configuration.
 * @returns Complete budget with inline ceiling, config budget and soft target.
 */
export const speedBudgetOptions = (
  raw: Partial<VitestSpeedBudgetOptions>,
): ResolvedSpeedBudget => {
  const maxInlineTimeout = raw.maxInlineTimeout ?? SPEED_BUDGET_DEFAULTS.maxInlineTimeout
  const maxTimeout = raw.maxTimeout ?? SPEED_BUDGET_DEFAULTS.maxTimeout
  const softTarget = raw.softTarget ?? SPEED_BUDGET_DEFAULTS.softTarget

  return {
    maxInlineTimeout,
    maxTimeout,
    softTarget,
  }
}

/**
 * Checks whether a file falls under the speed contract, as config or test.
 * @param filename Path tested against the vitest config and test file predicates.
 * @returns `true` for vitest/vite configs and files in the test scope.
 */
export const isSpeedScopedFile = (filename: string): boolean => (
  isVitestConfigFile(filename) || isTestScopedFile(filename)
)
