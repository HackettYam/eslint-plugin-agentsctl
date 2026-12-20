/**
 * Constants of the JSX prop-logic guard: the binary comparison operators whose inline use in
 *  a JSX prop counts as conditional logic.
 * @file guard-prop-logic-constants.ts
 */

/**
 * List the binary comparison operators whose inline use in a JSX prop counts as conditional
 *  logic.
 */
export const COMPARISON_OPERATORS = new Set<unknown>([
  '!=',
  '!==',
  '<',
  '<=',
  '==',
  '===',
  '>',
  '>=',
])
