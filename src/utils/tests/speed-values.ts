/**
 * Provides the primitive family of the speed contract (`vitest-speed-budget`): millisecond
 *  reading from Literals, timeout property budgets of an options object (`{ timeout
 *  }`/`testTimeout`/`hookTimeout`) and of a literal used as frame timeout (third argument). A
 *  literal above the ceiling is an error - the sanctioned platform budget lives in `DurationMs`
 *  (single shared source). Frame mobility lives in `speed-frames.ts`; the config block in
 *  `speed-config.ts`.
 * @file speed-values.ts
 */

import type { Rule } from 'eslint'

import {
  isGreaterThan,
  isGreaterThanOrEquals,
  isUndefined,
} from '../predicates.js'

import type { CoverageFinding } from './coverage-object-types.js'
import { namedProps } from './coverage-object.js'
import {
  TIMEOUT_ARG_POSITION,
  TIMEOUT_OPTION_PROPS,
} from './speed-constants.js'

/**
 * Reports the literal when its millisecond value exceeds the allowed budget.
 * @param node Literal node that anchors the over-budget report.
 * @param ms Millisecond value read from the literal under inspection.
 * @param max Maximum millisecond budget accepted by the contract.
 * @returns One finding when the value exceeds the budget, otherwise an empty
 *  list.
 */
const exceededFindings = (node: Rule.Node, ms: number, max: number): CoverageFinding[] => {
  const isOverBudget = isGreaterThan(ms, max)
  if (!isOverBudget) return []

  return [{
    data: { budget: String(max), value: String(ms) },
    messageId: 'budgetExceeded',
    node,
  }]
}

/**
 * Reads the millisecond number stored in a numeric literal node.
 * @param value Node cast to the raw literal shape exposed by the parser.
 * @returns The numeric value, or `undefined` when the node is not a number
 *  literal.
 */
export const literalMs = (value: Rule.Node): number | undefined => {
  const isLiteral = value.type === 'Literal'
  if (!isLiteral) return undefined
  const { value: literalValue } = value
  const isNumber = typeof literalValue === 'number'
  if (!isNumber) return undefined

  return literalValue
}

/**
 * Checks the timeout properties of an options object against the budget.
 * @param object Options object whose named timeout properties are inspected.
 * @param max Maximum millisecond budget allowed per timeout property.
 * @returns Findings for every literal timeout above the allowed budget.
 */
export const fromTimeoutProps = (
  object: Rule.Node,
  max: number,
): CoverageFinding[] => {
  return namedProps(object).flatMap(({ name, value }) => {
    const isTimeoutKey = TIMEOUT_OPTION_PROPS.has(name)
    if (!isTimeoutKey) return []
    const ms = literalMs(value)
    const isNonLiteral = isUndefined(ms)
    if (isNonLiteral) return []

    return exceededFindings(
      value,
      ms,
      max,
    )
  })
}

/**
 * Checks a numeric frame argument used as per-case timeout.
 * @param arg Argument node read as the literal timeout value.
 * @param index Position of the argument; only indices from two onward carry a
 *  budget.
 * @param max Maximum millisecond budget accepted for the case.
 * @returns Findings when the third argument literal exceeds the budget.
 */
export const numberArgFindings = (
  arg: Rule.Node,
  index: number,
  max: number,
): CoverageFinding[] => {
  const isAfterSignature = isGreaterThanOrEquals(index, TIMEOUT_ARG_POSITION)
  if (!isAfterSignature) return []
  const ms = literalMs(arg)
  const isNonLiteral = isUndefined(ms)
  if (isNonLiteral) return []

  return exceededFindings(
    arg,
    ms,
    max,
  )
}
