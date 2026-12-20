/**
 * Constants of the test-walk family: the comparison operators that classify a direct
 *  comparison node.
 * @file test-walk-constants.ts
 */

/** The binary operators that compare two operands (equality, order, `in`, `instanceof`). */
export const COMPARISON_OPERATORS = new Set([
  '!=',
  '!==',
  '==',
  '===',
  'in',
  'instanceof',
])
