/**
 * Rule runners of the speed contract (`rules/vitest-speed-budget`): the config mode reports
 *  the inline `test` budget block per `Property`, and the test-file mode reports the explicit
 *  per-case budgets per `CallExpression`. The finding builders stay in `speed-config.ts` and
 *  `speed-frames.ts`; the finding reports come from `coverage-check.ts`.
 * @file speed-check.ts
 */

import type { Rule } from 'eslint'

import { asLooseNode, asReportNode } from '../components/node.js'
import { asArray, isGreaterThan } from '../predicates.js'

import { reportCoverageFindings } from './coverage-check.js'
import type {
  ResolvedSpeedBudget,
  VitestSpeedBudgetOptions,
} from './speed-budget-types.js'
import { speedBudgetOptions } from './speed-budget.js'
import { budgetBlockFindings } from './speed-config.js'
import {
  frameCallFindings,
  isFrameCallee,
  setConfigFindings,
} from './speed-frames.js'

/**
 * Resolves the speed options of the visiting context with the contract defaults applied.
 * @param context Rule context whose first option carries the budget overrides.
 * @returns Complete budget for the config block and the test frames.
 */
const optionsOf = (context: Rule.RuleContext): ResolvedSpeedBudget => (
  speedBudgetOptions((context.options[0] ?? {}) as Partial<VitestSpeedBudgetOptions>)
)

/**
 * Reports the inline `test` budget block of a config file: only the `test` key reaches the
 *  contract, and each finding reports at the node the builder chose.
 * @param context Rule context that reports the findings.
 * @param node Property node visited in the config file.
 */
export const reportBudgetBlock = (
  context: Rule.RuleContext,
  node: Rule.Node,
): void => {
  const { key, value } = asLooseNode(node)
  const namedKey = key as { name?: string, type?: string }
  const isNamedTest = namedKey.type === 'Identifier' && namedKey.name === 'test'
  if (!isNamedTest) return
  reportCoverageFindings(context, budgetBlockFindings(asReportNode(value), optionsOf(context)))
}

/**
 * Reports the explicit per-case budgets of a test file: the `vi.setConfig` budget side first
 *  and then the frame arguments, so the report order matches the contract walk.
 * @param context Rule context that reports the findings.
 * @param node Call node visited in the test file.
 */
export const reportFrameBudget = (
  context: Rule.RuleContext,
  node: Rule.Node,
): void => {
  const callNode = asLooseNode(node)
  const callArguments = asArray(callNode.arguments)
  const calleeNode = asReportNode(callNode.callee)
  const options = optionsOf(context)
  const fromSetConfig = setConfigFindings(
    calleeNode,
    callArguments,
    options.maxInlineTimeout,
  )
  const isFrame = isFrameCallee(calleeNode)
  const frameFindings = (
    isFrame
      ? frameCallFindings(callArguments.map(asReportNode), options.maxInlineTimeout)
      : []
  )
  const hasBudgetSide = isFrame || isGreaterThan(fromSetConfig.length, 0)
  if (!hasBudgetSide) return
  reportCoverageFindings(context, fromSetConfig)
  reportCoverageFindings(context, frameFindings)
}
