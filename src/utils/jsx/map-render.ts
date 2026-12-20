/**
 * Detects `.map` calls whose callback returns JSX, the inline list composition the contract
 *  delegates to the declared list component.
 * @file map-render.ts
 */

import { containsJsx } from '../components/jsx.js'
import { isNode, type Node } from '../components/node.js'
import { asArray } from '../predicates.js'

import { MAP_METHOD } from './map-render-constants.js'

/**
 * Checks whether a member property is the `map` method, as identifier or computed literal.
 * @param value Member property node inspected as an identifier or literal.
 * @returns True when the property names the `map` method.
 */
const isMapProperty = (value: unknown): boolean => {
  if (!isNode(value)) return false
  const isIdentifier = value.type === 'Identifier'
  if (isIdentifier) return value.name === MAP_METHOD
  const isLiteral = value.type === 'Literal'
  if (!isLiteral) return false

  return value.value === MAP_METHOD
}

/**
 * Checks whether a call targets a `map` member, normal or optional.
 * @param value Call expression node whose callee is inspected.
 * @returns True when the callee is a member expression with the `map` property.
 */
const isMapCall = (value: Node): boolean => {
  const { callee } = value
  if (!isNode(callee)) return false
  const isMember = callee.type === 'MemberExpression'
  const isOptionalMember = callee.type === 'OptionalMemberExpression'
  if (!isMember && !isOptionalMember) return false

  return isMapProperty(callee.property)
}

/**
 * Checks whether the callback passed to a call contains JSX in its body.
 * @param value Call expression node whose first argument is inspected as a function.
 * @returns True when the arrow or function body contains JSX.
 */
const callbackRendersJsx = (value: Node): boolean => {
  const [callback] = asArray(value.arguments)
  if (!isNode(callback)) return false
  const isArrow = callback.type === 'ArrowFunctionExpression'
  const isFunction = callback.type === 'FunctionExpression'
  if (!isArrow && !isFunction) return false

  return containsJsx(callback.body)
}

/**
 * Checks whether a node is a `.map` call that renders JSX inside its callback.
 * @param value Candidate node examined as a call expression.
 * @returns True when the call is a `map` whose callback renders JSX.
 */
export const isMapRender = (value: unknown): boolean => {
  if (!isNode(value)) return false
  const isCall = value.type === 'CallExpression'
  if (!isCall) return false
  if (!isMapCall(value)) return false

  return callbackRendersJsx(value)
}
