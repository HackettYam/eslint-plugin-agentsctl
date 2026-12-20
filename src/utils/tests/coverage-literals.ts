/**
 * Checks the literals of the coverage contract: exact 100 literal per metric and inspectable
 *  LITERAL arrays (inline include/exclude) - coverage surface arrays are not shrunk quietly
 *  (spread, import or destructuring are invalid). Support for `coverage-metrics.ts`.
 * @file coverage-literals.ts
 */

import type { Rule } from 'eslint'

import { isNull } from '../predicates.js'

import { COVERAGE_THRESHOLD } from './coverage-constants.js'

/**
 * Checks whether a node is the numeric literal 100 required by the thresholds.
 * @param value Node tested for `Literal` type and exact numeric value.
 * @returns `true` only for the exact numeric `100` literal.
 */
export const isLiteral100 = (value: Rule.Node): boolean => (
  value.type === 'Literal' && value.value === COVERAGE_THRESHOLD
)

/**
 * Reads the string entries of an inline literal array.
 * @param value Node expected to be an `ArrayExpression` of string literals.
 * @returns Entry strings, or `null` when the array has spreads, identifiers or
 *  holes.
 */
export const literalArrayEntries = (value: Rule.Node): readonly string[] | null => {
  const isArray = value.type === 'ArrayExpression'
  if (!isArray) return null
  const { elements } = value as { elements: Array<Rule.Node | null> }
  const allLiteral = elements.every((element) => (
    !isNull(element) && element.type === 'Literal' && typeof element.value === 'string'
  ))
  const notLiteral = !allLiteral
  if (notLiteral) return null

  return elements.map((element) => {
    const { value: literal } = element as { value: string }

    return literal
  })
}
