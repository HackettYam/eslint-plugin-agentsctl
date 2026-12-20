/**
 * Checks the `test` block family of the config (`vitest-speed-budget`): the inline `test`
 *  block of the configuration declares `testTimeout = maxTimeout` and `slowTestThreshold =
 *  softTarget` EXACTLY (500/300 by default); missing keys or other values are reported. That
 *  magic literal does not ratchet down: the speed contract fixes THEM. EXPLICIT per-case
 *  budgets live in `speed-values.ts`/`speed-frames.ts`.
 * @file speed-config.ts
 */

import type { Rule } from 'eslint'

import { isUndefined } from '../predicates.js'

import type {
  CoverageFinding,
  PropPair,
} from './coverage-object-types.js'
import { namedProps } from './coverage-object.js'
import type { ResolvedSpeedBudget } from './speed-budget-types.js'
import type { BudgetKeyTarget } from './speed-config-types.js'
import { SPEED_BUDGET_DEFAULTS } from './speed-constants.js'
import { literalMs } from './speed-values.js'

/**
 * Reports a single declarative key of the block as missing or not exact.
 * @param props Named properties of the `test` block being inspected.
 * @param blockNode Block node that anchors the missing-key report.
 * @param root0 Target descriptor holding the key name and expected budget.
 * @param root0.budget Exact millisecond value the key must declare.
 * @param root0.key Property name checked inside the `test` block.
 * @returns Empty when the key is exact, or one finding for missing or inexact
 *  values.
 */
const budgetKeyFindings = (
  props: readonly PropPair[],
  blockNode: Rule.Node,
  { budget, key }: BudgetKeyTarget,
): CoverageFinding[] => {
  const entry = props.find(({ name }) => name === key)
  const isMissing = isUndefined(entry)
  if (isMissing) {
    return [{
      data: {},
      messageId: `${key}Required`,
      node: blockNode,
    }]
  }
  const ms = literalMs(entry.value)
  const isExact = !isUndefined(ms) && ms === budget
  if (isExact) return []

  return [
    {
      data: { budget: String(budget) },
      messageId: `${key}Budget`,
      node: entry.value,
    },
  ]
}

/**
 * Checks the inline `test` block for the exact speed budget keys.
 * @param testValue Node assigned to `test`, expected to be an object expression.
 * @param options Resolved budgets that fix both declarative values.
 * @returns Findings for a non-inline block or each missing or inexact key.
 */
export const budgetBlockFindings = (
  testValue: Rule.Node,
  options: ResolvedSpeedBudget = SPEED_BUDGET_DEFAULTS,
): CoverageFinding[] => {
  const isInline = testValue.type === 'ObjectExpression'
  if (!isInline) {
    return [{
      data: {},
      messageId: 'budgetBlockRequired',
      node: testValue,
    }]
  }
  const props = namedProps(testValue)

  return [
    ...budgetKeyFindings(
      props,
      testValue,
      { budget: options.maxTimeout, key: 'testTimeout' },
    ),
    ...budgetKeyFindings(
      props,
      testValue,
      { budget: options.softTarget, key: 'slowTestThreshold' },
    ),
  ]
}
