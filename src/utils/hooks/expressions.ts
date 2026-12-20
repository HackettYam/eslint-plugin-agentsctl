/**
 * Structural reads of hook expressions: unwrapping transparent wrappers, classifying
 *  functions, conditions and collections, and deriving a stable property label.
 * @file expressions.ts
 */

import { EXPRESSION_WRAPPERS } from '../ast/traversal.js'
import { isNode, type Node } from '../components/node.js'
import { isString } from '../predicates.js'

import {
  COLLECTION_LITERAL_TYPES,
  COMPARISON_OPERATORS,
  CONDITION_TYPES,
  FALLBACK_LABELS,
  FUNCTION_TYPES,
} from './expression-constants.js'

/**
 * Returns the last node of the transparent wrapper chain (casts and
 *  parentheses).
 * @param value Expression that may be wrapped by casts or parentheses.
 * @returns Innermost node once every transparent wrapper is removed.
 */
export const unwrap = (value: Node): Node => {
  let current = value
  while (EXPRESSION_WRAPPERS.has(current.type)) {
    const { expression } = current
    if (!isNode(expression)) break
    current = expression
  }

  return current
}

/**
 * Checks whether the value is a function (arrow or function
 *  expression).
 * @param value Expression tested against the function node catalog.
 * @returns True when the value produces a callable function value.
 */
export const isFunctionValue = (value: unknown): boolean => (
  isNode(value) && FUNCTION_TYPES.has(value.type)
)

/**
 * Checks whether the expression represents an inline condition or
 *  logical value.
 * @param value Node inspected for conditional, logical, unary or binary
 *  shape.
 * @returns True when the node expresses a comparison or conditional.
 */
export const isConditionValue = (value: Node): boolean => {
  const isConditional = CONDITION_TYPES.has(value.type)
  if (isConditional) return true
  const isUnary = value.type === 'UnaryExpression'
  if (isUnary) {
    const { operator } = value
    const isOperator = isString(operator)

    return isOperator && COMPARISON_OPERATORS.has(operator)
  }
  const isBinary = value.type === 'BinaryExpression'
  if (!isBinary) return false
  const { operator } = value
  const isOperator = isString(operator)

  return isOperator && COMPARISON_OPERATORS.has(operator)
}

/**
 * Checks whether the value is an array or object literal recreated
 *  each render.
 * @param value Node tested against the collection literal types.
 * @returns True when the node builds a fresh collection reference.
 */
export const isCollectionLiteral = (value: Node): boolean => (
  COLLECTION_LITERAL_TYPES.has(value.type)
)

/**
 * Reads the stable name of a property key, or the generic fallback
 *  label.
 * @param value Property node whose key supplies the report label.
 * @returns Key name or literal text, falling back when unavailable.
 */
export const propertyLabel = (value: unknown): string => {
  if (!isNode(value)) return FALLBACK_LABELS.value
  const isProperty = value.type === 'Property'
  if (!isProperty) return FALLBACK_LABELS.value
  const { key } = value
  if (!isNode(key)) return FALLBACK_LABELS.value
  const { name, value: literal } = key
  if (isString(name)) return name
  if (isString(literal)) return literal

  return FALLBACK_LABELS.value
}
