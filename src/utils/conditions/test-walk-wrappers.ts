/**
 * Transparent wrappers of the test-to-comparison path (`no-loose-conditionals`): logical
 *  chains and negations that the walk crosses to keep descending toward the test.
 * @file test-walk-wrappers.ts
 */

import type { Rule } from 'eslint'

import type {
  LogicalChainNode,
  UnaryTestNode,
} from './test-walk-types.js'

/**
 * Predicates with narrowing (endorsed pattern): the comparison lives in
 *  the predicate body, not in the test position.
 * @param node AST node narrowed to a logical chain.
 * @returns True when the node is a logical expression.
 */
export const isLogicalChain = (node: Rule.Node): node is LogicalChainNode => node.type === 'LogicalExpression'

export const isNegationWrapper = (node: Rule.Node): node is UnaryTestNode => node.type === 'UnaryExpression'
