/**
 * Listener walk of the create-body walk of the rules-directory purity guard
 *  (`rules/rules-dir-purity`): the listener objects of every `return { ...listeners }`
 *  shape, where each listener must be a one-expression arrow.
 * @file rules-dir-listeners.ts
 */

import type { Rule } from 'eslint'

import { typeOf } from '../ast/guards.js'
import { asLooseNode } from '../components/node.js'
import { asArray, isNullish } from '../predicates.js'

import type { LooseBodyNode } from './rules-dir-create-types.js'
import { isBlockFunction } from './rules-dir-gates.js'

/**
 * Collects the listener objects of the create body: the direct return, the gate blocks
 *  and the gate `if` branches are visited (every `return { ...listeners }` shape). Absent
 *  `if` branches arrive as `null` and stay out; the self-recursion covers the nested
 *  blocks and the gate chains.
 * @param node Create-body statement or block whose listener returns are collected.
 * @returns The object expressions the create body returns as listener maps.
 */
const listenerReturns = (node: unknown): unknown[] => {
  const type = typeOf(node)
  const isReturn = type === 'ReturnStatement'
  const isBlock = type === 'BlockStatement'
  const isIf = type === 'IfStatement'
  if (isNullish(node)) {
    return []
  }

  const {
    alternate,
    argument,
    body,
    consequent,
  } = asLooseNode(node) as LooseBodyNode
  const argumentIsObject = typeOf(argument) === 'ObjectExpression'
  const returnObject = isReturn && argumentIsObject ? [argument] : []
  const branchReturns = isIf ? [...listenerReturns(consequent), ...listenerReturns(alternate)] : []
  const blockReturns = isBlock ? asArray(body).flatMap(listenerReturns) : []

  return [
    ...returnObject,
    ...blockReturns,
    ...branchReturns,
  ]
}

/**
 * Walks one listener object property: a block-bodied listener is rule logic.
 * @param context Rule context used to report findings.
 * @param property Listener property of the returned object.
 */
const walkListener = (context: Rule.RuleContext, property: unknown): void => {
  const { value } = asLooseNode(property) as LooseBodyNode
  const hasBody = isBlockFunction(value)
  if (!hasBody) {
    return
  }

  const { key } = asLooseNode(property) as LooseBodyNode
  const keyNode = key as { name?: string } | undefined
  context.report({
    data: { listener: keyNode?.name ?? typeOf(property) },
    messageId: 'listener',
    node: property as Rule.Node,
  })
}

/**
 * Walks the listener returns of the create body: every listener of every returned object
 *  runs the block-body gate.
 * @param context Rule context used to report findings.
 * @param createBody Block statement of the rule `create`.
 */
export const walkListenerReturns = (
  context: Rule.RuleContext,
  createBody: unknown,
): void => {
  for (const returned of listenerReturns(createBody)) {
    const { properties } = asLooseNode(returned) as LooseBodyNode
    for (const listenerProperty of asArray(properties)) {
      walkListener(context, listenerProperty)
    }
  }
}
