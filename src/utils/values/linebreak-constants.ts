/**
 * Documents the node-type families that decide when `no-value-linebreak` wraps a multiline
 *  value in parentheses. Span types always need the wrap; chain types need it only when the
 *  break falls inside the member part.
 * @file linebreak-constants.ts
 */

/** Node types whose multiline span must be enclosed in a parenthesized wrap. */
export const SPAN_TYPES = new Set([
  'BinaryExpression',
  'ConditionalExpression',
  'LogicalExpression',
  'MemberExpression',
])

/**
 * Call and await node types that need a wrap only when the break falls in their member chain.
 */
export const CHAIN_TYPES = new Set(['AwaitExpression', 'CallExpression'])
