/**
 * Detect render atoms, atom-only data literals and simple guard conditions shared by the
 *  component guards.
 * @file detect.ts
 */

import { asArray, isRecord } from '../predicates.js'

import { containsJsx } from './jsx.js'
import { isNode, type Node } from './node.js'

/**
 * Recognize a computation-free render atom: identifier, literal, member projection, optional chain
 *  or JSX.
 * @param node AST expression inspected by the guard; chains count only when they project a member
 *  from an inner expression.
 * @returns True for accepted atom shapes, false for calls, operators and other computed
 *  expressions.
 */
export const isAtom = (node: unknown): boolean => {
  if (!isNode(node)) {
    return false
  }

  /*
   * Optional read chain (`diff?.version`): a pure projection (TS-estree
   *  flattens it to `MemberExpression`; espree uses `OptionalMember`).
   */
  const isOptionalChain = node.type === 'ChainExpression'
  if (isOptionalChain) {
    const inner = (node.expression as Node | undefined)?.type
    const isMemberProjection = inner === 'MemberExpression' || inner === 'OptionalMemberExpression'

    return isMemberProjection
  }
  const { type } = node

  return (
    type === 'Identifier' || type === 'Literal'
    || type === 'MemberExpression' || type === 'OptionalMemberExpression'
    || type === 'JSXElement' || type === 'JSXFragment'
  )
}

/**
 * Recognize an object or array literal built exclusively from render atoms.
 * @param node Candidate expression; arrays are checked element by element and object properties
 *  only through their values.
 * @returns True when every nested element is an atom, false when a call or operator slips into the
 *  data.
 */
export const isAtomLiteral = (node: unknown): boolean => {
  if (!isNode(node)) {
    return false
  }
  switch (node.type) {
    case 'ArrayExpression':
      return asArray(node.elements).every(isAtomLiteral)
    case 'ObjectExpression':
      return asArray(node.properties).every((property) => isNode(property) && property.type === 'Property' && isAtomLiteral(property.value))
    default:
      return isAtom(node)
  }
}

/**
 * Recognize a guard condition composed of atoms, negation, `typeof`, comparisons and nested
 *  ternaries.
 * @param node Test expression of an `if`; both operands and both ternary branches must stay simple
 *  for the whole node to pass.
 * @returns True when the condition stays within the allowed shapes, false for calls and computed
 *  tests.
 */
export const isSimpleCondition = (node: unknown): boolean => {
  if (!isNode(node)) {
    return false
  }
  switch (node.type) {
    case 'UnaryExpression':
      return node.operator === '!' || node.operator === 'typeof'
    case 'BinaryExpression':
    case 'LogicalExpression':
      return isSimpleCondition(node.left) && isSimpleCondition(node.right)
    case 'ConditionalExpression':
      return isSimpleCondition(node.consequent) && isSimpleCondition(node.alternate)
    default:
      return isAtom(node)
  }
}

/**
 * Recognize a component return value that only composes render output.
 * @param node Returned expression; portal calls pass when any argument subtree contains JSX, and
 *  logical branches must keep a simple test.
 * @returns True for atoms, JSX-bearing portal calls and render-shaped conditionals, false for
 *  computed values.
 */
export const isRenderReturn = (node: unknown): boolean => {
  if (!isNode(node)) {
    return false
  }
  switch (node.type) {
    case 'CallExpression':
      // Render API (`createPortal(<jsx/>, mount)`): JSX appears in the arguments.
      return Object.values(node).some((value) => isRecord(value) && containsJsx(value))
    case 'ConditionalExpression':
      return isRenderReturn(node.consequent) && isRenderReturn(node.alternate)
    case 'LogicalExpression':
      return isRenderReturn(node.right) && isSimpleCondition(node.left)
    default:
      return isAtom(node)
  }
}
