/**
 * `not empty` part of the composed chain (`no-raw-predicates` family): `X !== ''` or a length
 *  comparison with content (`X.length > 0`).
 * @file suggestion-length-parts.ts
 */

import type { Rule } from 'eslint'

import {
  kindLiteralOf,
  type BinaryShape,
  type TextOf,
} from './operands.js'
import { type ComboPart } from './suggestion-combo-types.js'
import { isStrictGreaterThan, isStrictNotEquals } from './suggestion-operators.js'

const isLengthProperty = (node: Rule.Node): boolean => (
  node.type === 'MemberExpression' && (node as { property?: { name?: string } | undefined }).property?.name === 'length'
)

const isZeroLiteral = (node: Rule.Node): boolean => (
  node.type === 'Literal' && node.value === 0
)

/**
 * Length comparison that checks for content (`X.length > 0`)?
 * @param left Left operand of the compared chain.
 * @param right Right operand of the compared chain.
 * @returns True when the comparison reads a non-empty length.
 */
const isEmptyLength = (left: Rule.Node, right: Rule.Node): boolean => (
  isLengthProperty(left) && isZeroLiteral(right)
)

/**
 * `not empty` part (`X !== ''` or `X.length > 0`).
 * @param be Binary comparison shape checked for the empty test.
 * @param text Renders an AST node as source text.
 * @returns Composed `notEmpty` part, or null when the shape misses it.
 */
export const notEmptyPartOf = (be: BinaryShape, text: TextOf): ComboPart | null => {
  const isEmptyCompare = isStrictNotEquals(be.operator) && kindLiteralOf(be.right) === ''
  if (isEmptyCompare) return { kind: 'notEmpty', operand: text(be.left) }
  const isLengthCompare = isStrictGreaterThan(be.operator) && isEmptyLength(be.left, be.right)
  if (!isLengthCompare) return null
  const { object } = be.left as { object?: Rule.Node | undefined }
  if (!object) return null

  return { kind: 'notEmpty', operand: text(object) }
}
