/**
 * Expose typed accessors for `typeof` operands and logical negation nodes in the condition
 *  rules.
 * @file operand-unary.ts
 */

import type { Rule } from 'eslint'

import { asReportNode } from '../components/node.js'

import type { OperatorShape, UnaryShape } from './operand-unary-types.js'

/**
 * Return the operand of a `typeof` unary expression, or `null` for other nodes.
 * @param node Expression under inspection; both the `UnaryExpression` type and the `typeof`
 *  operator must match.
 * @returns Argument node of the `typeof` test, or `null` when the expression is a different unary
 *  or not unary at all.
 */
export const typeofOperandOf = (node: Rule.Node): Rule.Node | null => {
  const isUnary = node.type === 'UnaryExpression'
  if (!isUnary) return null
  const { argument, operator } = node
  const isTypeofOperator = operator === 'typeof'
  if (!isTypeofOperator) return null

  return asReportNode(argument)
}

/**
 * Test whether a node is a logical `!` negation and expose its argument for casts.
 * @param node Expression under inspection; only `UnaryExpression` nodes whose operator is `!`
 *  qualify.
 * @returns True for negation nodes, with a type predicate that types the `argument` field.
 */
export const isNegation = (node: Rule.Node): node is Rule.Node & UnaryShape => (
  node.type === 'UnaryExpression' && (node as OperatorShape).operator === '!'
)
