/**
 * Leak guard for `useEffect`: an effect that registers a listener, timer, observer or
 *  subscription must return its cleanup, the function that releases the resource on unmount or
 *  dependency change. Without cleanup the resource outlives the component and accumulates
 *  handlers.
 * @file effects.ts
 */

import type { Rule } from 'eslint'

import { isNode, type Node } from '../components/node.js'
import { asArray, isString } from '../predicates.js'

import {
  EFFECT_NAME,
  SUBSCRIPTION_CALLS,
  SUBSCRIPTION_CONSTRUCTORS,
} from './effect-constants.js'
import { isFunctionValue, unwrap } from './expressions.js'
import { calleeName } from './member.js'
import { pushChildren } from './walk.js'

/**
 * Checks whether the call or construction opens a resource that
 *  requires cleanup.
 * @param value Expression classified as a subscription call or
 *  constructor.
 * @returns True when the callee belongs to the subscription catalogs.
 */
const isSubscription = (value: Node): boolean => {
  const isConstruction = value.type === 'NewExpression'
  const name = calleeName(value.callee)
  const isName = isString(name)
  if (isConstruction) return isName && SUBSCRIPTION_CONSTRUCTORS.has(name)
  const isCall = value.type === 'CallExpression'
  if (!isCall) return false

  return isName && SUBSCRIPTION_CALLS.has(name)
}

/**
 * Checks whether the effect subtree registers any subscription or
 *  timer.
 * @param root Root node of the subtree scanned for resource
 *  registration.
 * @returns True when any node opens a subscription or timer.
 */
const containsSubscription = (root: unknown): boolean => {
  if (!isNode(root)) return false
  const stack: Node[] = [root]
  while (stack.length > 0) {
    const node = stack.pop()
    if (!node) continue
    if (isSubscription(node)) return true
    pushChildren(node, stack)
  }

  return false
}

/**
 * Checks whether the effect callback returns a cleanup function.
 * @param body Callback body inspected for a returned function value.
 * @returns True when the body is a function or returns one explicitly.
 */
const returnsCleanup = (body: unknown): boolean => {
  if (!isNode(body)) return false
  const isBlock = body.type === 'BlockStatement'
  if (!isBlock) return isFunctionValue(body)
  const { body: statements } = body

  return asArray(statements).some((statement) => (
    isNode(statement)
    && statement.type === 'ReturnStatement'
    && isFunctionValue(statement.argument)
  ))
}

/**
 * Checks whether the effect registers a resource without returning its
 *  cleanup.
 * @param call `useEffect` call whose callback body is inspected.
 * @returns True when a subscription is present and no cleanup returns.
 */
const isLeakingEffect = (call: Node): boolean => {
  const [callback] = asArray(call.arguments)
  if (!isNode(callback)) return false
  const isCallback = isFunctionValue(callback)
  if (!isCallback) return false
  const { body } = callback
  const hasSubscription = containsSubscription(body)
  const hasCleanup = returnsCleanup(body)

  return hasSubscription && !hasCleanup
}

/**
 * Reports the `useEffect` call that registers a resource without
 *  cleanup.
 * @param context Rule context used to emit the cleanup report.
 * @param value Candidate node unwrapped before the effect check.
 */
export const checkEffectCleanup = (
  context: Rule.RuleContext,
  value: unknown,
): void => {
  if (!isNode(value)) return
  const call = unwrap(value)
  const isCall = call.type === 'CallExpression'
  if (!isCall) return
  const isEffect = calleeName(call.callee) === EFFECT_NAME
  if (!isEffect) return
  const isLeak = isLeakingEffect(call)
  if (!isLeak) return
  context.report({ messageId: 'cleanup', node: call })
}
