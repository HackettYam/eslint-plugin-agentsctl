/**
 * Define the suggestion contract, binary and logical shapes and loose walk node used by the
 *  operand helpers.
 * @file operands-types.ts
 */

import type { Rule } from 'eslint'

export type Suggestion = {
  args: readonly string[],
  negated: boolean,
  util: string,
}

export type BinaryShape = {
  left: Rule.Node,
  operator: string,
  right: Rule.Node,
}

export type LogicalShape = {
  left: Rule.Node,
  operator: string,
  right: Rule.Node,
}

export type TextOf = (node: Rule.Node) => string

/** Describe a loose ESTree node with an optional `type` tag and an open string index signature. */
export type LooseNode = { [key: string]: unknown, type?: string }
