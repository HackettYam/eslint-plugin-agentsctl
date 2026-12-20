/**
 * Direct comparison classifier (`no-loose-conditionals`): a BinaryExpression whose operator
 *  compares (a test or a bare return).
 * @file test-walk-comparison.ts
 */

import type { Rule } from 'eslint'

import { COMPARISON_OPERATORS } from './test-walk-constants.js'

/**
 * Direct comparison (a Binary node with a comparison operator)?
 * @param node AST node classified as a comparison or not.
 * @returns True when the node compares two operands.
 */
export const isComparison = (node: Rule.Node): boolean => (
  node.type === 'BinaryExpression'
  && COMPARISON_OPERATORS.has(node.operator)
)
