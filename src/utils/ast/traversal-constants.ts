/**
 * Constants of the loose AST traversal: node keys that are NOT walked (parent, range and loc
 *  would break the manual walk or the recursion) and transparent wrappers with a single
 *  `expression` child. The walk predicates and helpers live in `traversal.ts`, and the original
 *  surface is served from there through a re-export.
 * @file traversal-constants.ts
 */

/**
 * Node keys that are NOT walked (parent, range and loc would break the
 *  manual walk or the recursion).
 */
export const SKIP_KEYS = new Set([
  'parent',
  'range',
  'loc',
])

/**
 * Transparent wrappers with a single `expression` child: they do not
 *  interrupt the test-to-comparison path. TS cases (outside the ESTree
 *  core contract) are resolved by bounded casts, so the parent is not
 *  re-structured.
 */
export const EXPRESSION_WRAPPERS = new Set([
  'ChainExpression',
  'ParenthesizedExpression',
  'TSAsExpression',
  'TSSatisfiesExpression',
  'TSNonNullExpression',
  'TSTypeAssertion',
])
