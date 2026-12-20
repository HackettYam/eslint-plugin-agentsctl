/**
 * Define the function-like node shape and its narrowing predicate for the `one-per-file` walk.
 * @file one-per-file-types.ts
 */

import { typeOf } from '../ast/guards.js'

import { isNode } from './node.js'

/**
 * Describe a candidate component function with its body, id, params and concrete function type.
 */
type FnLikeNode = {
  body: unknown,
  id?: unknown,
  params: unknown[],
  type: 'ArrowFunctionExpression' | 'FunctionDeclaration' | 'FunctionExpression',
}

const FN_TYPES = new Set([
  'ArrowFunctionExpression',
  'FunctionDeclaration',
  'FunctionExpression',
])

/**
 * Narrow an unknown value to the function-like node shape used by the one-per-file walk.
 * @param value Candidate produced by the walk; it must be a node whose `type` belongs to the arrow,
 *  declaration or function expression set.
 * @returns True when the value is a function node, with a type predicate that unlocks body, id and
 *  params.
 */
const isFnLike = (value: unknown): value is FnLikeNode => (
  isNode(value) && FN_TYPES.has(typeOf(value))
)

export type { FnLikeNode }

export { isFnLike }
