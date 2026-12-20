/**
 * Ban inline conditionals in JSX props so every prop receives a value already derived by the
 *  controller.
 * @file guard-prop-logic.ts
 */

import type { Rule } from 'eslint'

import { SKIP_KEYS } from '../ast/traversal.js'
import { isString } from '../predicates.js'

import { COMPARISON_OPERATORS } from './guard-prop-logic-constants.js'
import {
  asReportNode,
  isNode,
  type Node,
} from './node.js'

/**
 * Recognize expression nodes that encode a conditional decision inside a prop.
 * @param node Candidate expression; ternaries and logical operators always qualify, while binary
 *  comparisons and `!` qualify by operator.
 * @returns True for conditional, logical, comparison and negation nodes, false for plain values and
 *  calls.
 */
const isConditionalNode = (node: Node): boolean => {
  const isTypeConditional = node.type === 'ConditionalExpression' || node.type === 'LogicalExpression'
  if (isTypeConditional) return true
  const isComparison = node.type === 'BinaryExpression' && COMPARISON_OPERATORS.has(node.operator)
  const isNot = node.type === 'UnaryExpression' && node.operator === '!'

  return isComparison || isNot
}

/**
 * Test whether a node ends the prop walk because it owns a separate scope or subtree.
 * @param node Expression visited by the walk; nested functions and JSX elements or fragments
 *  delimit the inspected prop value.
 * @returns True when traversal must stop at the node, false for ordinary expressions.
 */
const isBoundary = (node: Node): boolean => {
  const isFunction = (
    node.type === 'ArrowFunctionExpression'
    || node.type === 'FunctionExpression'
    || node.type === 'FunctionDeclaration'
  )
  const isJsx = node.type === 'JSXElement' || node.type === 'JSXFragment'

  return isFunction || isJsx
}

/**
 * Find the outermost conditional expression inside a prop value subtree.
 * @param root Prop expression to inspect; the search returns immediately on the first conditional
 *  and never enters callbacks or nested JSX.
 * @returns The outermost conditional node found, or `undefined` when the prop holds a plain value.
 */
const conditionalIn = (root: unknown): Node | undefined => {
  if (!isNode(root)) return undefined
  if (isConditionalNode(root)) return root
  if (isBoundary(root)) return undefined
  for (const [key, child] of Object.entries(root)) {
    if (SKIP_KEYS.has(key)) continue
    const children = Array.isArray(child) ? child : [child]
    for (const nested of children) {
      const found = conditionalIn(nested)
      if (found) return found
    }
  }

  return undefined
}

/**
 * Report the outermost inline conditional found in a JSX attribute expression.
 * @param context Rule context that emits `propLogic` with the prop name resolved from the
 *  attribute.
 * @param attribute JSX attribute node; only expression containers are scanned, and unnamed
 *  attributes report as `prop`.
 */
export function checkJsxPropLogic(context: Rule.RuleContext, attribute: unknown): void {
  if (!isNode(attribute)) return
  const { name: attributeName, value: initializer } = attribute
  const isExpressionContainer = isNode(initializer) && initializer.type === 'JSXExpressionContainer'
  if (!isExpressionContainer) return
  const conditional = conditionalIn(initializer.expression)
  if (!conditional) return
  const identifier = isNode(attributeName) ? attributeName.name : undefined
  const isNamed = isString(identifier)
  const prop = isNamed ? identifier : 'prop'
  context.report({
    data: { prop },
    messageId: 'propLogic',
    node: asReportNode(conditional),
  })
}
