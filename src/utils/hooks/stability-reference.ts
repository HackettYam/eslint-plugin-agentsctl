/**
 * Detects logical expressions whose fallback builds a fresh reference (`data ?? []`), which
 *  the classifier reads as a derived collection instead of a nameable condition.
 * @file stability-reference.ts
 */

import { isNode, type Node } from '../components/node.js'

import { isCollectionCall } from './collections.js'
import { isCollectionLiteral, unwrap } from './expressions.js'

/**
 * Checks whether a node builds a new collection or object on every evaluation.
 * @param node AST node examined for a collection literal or a collection-producing call.
 * @returns True when each evaluation yields a fresh reference.
 */
const isReferenceValue = (node: Node): boolean => (
  isCollectionLiteral(node) || isCollectionCall(node)
)

/**
 * Checks whether either operand of a logical expression produces a fresh reference.
 * @param node Logical expression node whose left and right operands are unwrapped and inspected.
 * @returns True when at least one operand builds a new collection or object.
 */
export const hasReferenceOperand = (node: Node): boolean => {
  const isLogical = node.type === 'LogicalExpression'
  if (!isLogical) return false
  const { left, right } = node
  const isLeftReference = isNode(left) && isReferenceValue(unwrap(left))
  const isRightReference = isNode(right) && isReferenceValue(unwrap(right))

  return isLeftReference || isRightReference
}
