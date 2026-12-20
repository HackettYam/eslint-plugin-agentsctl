/**
 * Gate recognizers of the create-body walk of the rules-directory purity guard
 *  (`rules/rules-dir-purity`): the block-bodied function shape and the early-return gate
 *  shape the statement classifier reads.
 * @file rules-dir-gates.ts
 */

import { typeOf } from '../ast/guards.js'
import { asLooseNode } from '../components/node.js'
import { asArray, isNullish } from '../predicates.js'

import type { LooseBodyNode } from './rules-dir-create-types.js'

/**
 * Tells whether the node is a function definition with a block body — the logic shape the
 *  create body must not carry (statements live inside it).
 * @param node Node tested for the block-bodied function shape.
 * @returns True when the node is an arrow or function expression carrying a block.
 */
export const isBlockFunction = (node: unknown): boolean => {
  const type = typeOf(node)
  const isArrow = type === 'ArrowFunctionExpression'
  const isFunctionExpression = type === 'FunctionExpression'
  const isFunction = isArrow || isFunctionExpression
  if (!isFunction) {
    return false
  }

  const { body } = asLooseNode(node) as LooseBodyNode

  return typeOf(body) === 'BlockStatement'
}

/**
 * Tells whether the node is a gate branch: a single `return` statement, bare or inside a
 *  one-statement block.
 * @param branch Branch node tested for the gate shape.
 * @returns True when the branch only returns.
 */
export const isGateReturn = (branch: unknown): boolean => {
  const type = typeOf(branch)
  const isBareReturn = type === 'ReturnStatement'
  if (isBareReturn) {
    return true
  }

  const isBlock = type === 'BlockStatement'
  if (!isBlock) {
    return false
  }

  const { body } = asLooseNode(branch) as LooseBodyNode
  const statements = asArray(body)
  const isSingle = statements.length === 1
  const isFirstReturn = isSingle && typeOf(statements[0]) === 'ReturnStatement'

  return isFirstReturn
}

/**
 * Tells whether the `if` is a gate: the consequent only returns and the alternate (absent
 *  branches are `null`) is either absent, another gate `if` or a bare return.
 * @param statement If statement tested for the gate shape.
 * @returns True when the statement is an early-return gate.
 */
export const isGateIf = (statement: unknown): boolean => {
  const { alternate, consequent } = asLooseNode(statement) as LooseBodyNode
  const isGateBranch = isGateReturn(consequent)
  if (!isGateBranch) {
    return false
  }

  const isAbsent = isNullish(alternate)
  const isGateChain = typeOf(alternate) === 'IfStatement'
  const isElseReturn = isGateReturn(alternate)

  return isAbsent || isGateChain || isElseReturn
}
