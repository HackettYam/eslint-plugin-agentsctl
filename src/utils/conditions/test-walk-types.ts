/**
 * Type shapes of the test-walk family: the narrowed logical chain and negation nodes the
 *  walk crosses.
 * @file test-walk-types.ts
 */

import type { Rule } from 'eslint'

/** Typed logical chain of the AST (narrow for walking through left/right). */
export type LogicalChainNode = Extract<Rule.Node, { type: 'LogicalExpression' }>

/** Typed AST negation (narrow for resuming through the argument). */
export type UnaryTestNode = Extract<Rule.Node, { type: 'UnaryExpression' }>
