/**
 * Constants of the test speed contract family: the budget defaults of the canonical platform
 *  contract and the declarative timeout keys of the vitest options objects.
 * @file speed-constants.ts
 */

import type { ResolvedSpeedBudget } from './speed-budget-types.js'

/**
 * Names the argument position of the timeout budget: the numeric third argument of a test
 *  frame call sits after the name and the callback.
 */
export const TIMEOUT_ARG_POSITION = 2

/** Lists the declarative timeout keys of vitest options objects. */
export const TIMEOUT_OPTION_PROPS = new Set([
  'hookTimeout',
  'testTimeout',
  'timeout',
])

/** Sets the budget defaults of the canonical platform contract. */
export const SPEED_BUDGET_DEFAULTS: ResolvedSpeedBudget = {
  maxInlineTimeout: 500,
  maxTimeout: 500,
  softTarget: 300,
}
