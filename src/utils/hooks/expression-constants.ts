/**
 * Constants for the hook-return classifier: function types, condition types, comparison
 *  operators and collection literals. Hooks family, consumed by `expressions.ts`.
 * @file expression-constants.ts
 */

/** Nodes that produce a function, an unstable callback on every render. */
export const FUNCTION_TYPES = new Set([
  'ArrowFunctionExpression',
  'FunctionExpression',
])

/**
 * Conditional and logical nodes that the return statement never
 *  evaluates inline.
 */
export const CONDITION_TYPES = new Set([
  'ConditionalExpression',
  'LogicalExpression',
])

/** Operators that express a condition rather than arithmetic. */
export const COMPARISON_OPERATORS = new Set([
  '!==',
  '===',
  '!',
  '<',
  '<=',
  '==',
  '>',
  '>=',
  'in',
  'instanceof',
  'typeof',
])

/** Literals that create a fresh reference on every render. */
export const COLLECTION_LITERAL_TYPES = new Set([
  'ArrayExpression',
  'ObjectExpression',
])

/** Generic report labels used when no property name is available. */
export const FALLBACK_LABELS = {
  return: 'return',
  value: 'value',
} as const
