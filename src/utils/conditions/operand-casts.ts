/**
 * Unwrap transparent expression wrappers and expose typed binary and logical operand shapes.
 * @file operand-casts.ts
 */

import type { Rule } from 'eslint'

import { EXPRESSION_WRAPPERS } from '../ast/traversal.js'
import { asReportNode } from '../components/node.js'

import type { BinaryShape, LogicalShape } from './operands-types.js'

/**
 * Strip every transparent wrapper from an expression and return the innermost node.
 * @param node Expression possibly wrapped by parentheses, `TSAsExpression` or similar; the loop
 *  follows each `expression` child.
 * @returns Innermost unwrapped node, or the original node when it is not a wrapper or the chain
 *  ends.
 */
export const unwrapAll = (node: Rule.Node): Rule.Node => {
  let current = node
  while (EXPRESSION_WRAPPERS.has(current.type)) {
    const { expression } = current as { expression?: Rule.Node | undefined }
    if (!expression) break
    current = expression
  }

  return current
}

/**
 * View the node as the binary shape: the narrowed estree node carries the operands and the
 *  shape re-frames them as rule nodes for the suggestion helpers.
 * @param node Node narrowed to the `BinaryExpression` type.
 * @returns The binary shape, or null when the node is another expression kind.
 */
export const asBinary = (node: Rule.Node): BinaryShape | null => {
  const isBinaryShape = node.type === 'BinaryExpression'
  if (!isBinaryShape) return null
  const {
    left,
    operator,
    right,
  } = node

  return {
    left: asReportNode(left),
    operator,
    right: asReportNode(right),
  }
}

/**
 * View the node as the logical shape: the narrowed estree node carries the operands and the
 *  shape re-frames them as rule nodes for the suggestion helpers.
 * @param node Node narrowed to the `LogicalExpression` type.
 * @returns The logical shape, or null when the node is another expression kind.
 */
export const asLogical = (node: Rule.Node): LogicalShape | null => {
  const isLogicalShape = node.type === 'LogicalExpression'
  if (!isLogicalShape) return null
  const {
    left,
    operator,
    right,
  } = node

  return {
    left: asReportNode(left),
    operator,
    right: asReportNode(right),
  }
}
