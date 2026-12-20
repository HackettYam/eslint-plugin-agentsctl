/**
 * Detect React and custom hook calls by `use*` prefix on identifiers, members and member
 *  chains rooted in a call.
 * @file hooks.ts
 */

import { isString } from '../predicates.js'

import { HOOK_NAME } from './hooks-constants.js'
import { isNode, type Node } from './node.js'

/**
 * Test whether a callee expression names a React or custom hook.
 * @param callee Callee of a call expression; identifiers are tested by name and members by their
 *  property name.
 * @returns True when the callee matches the `use*` hook prefix, false for other functions and
 *  computed members.
 */
export const isHookCallee = (callee: unknown): boolean => {
  if (!isNode(callee)) {
    return false
  }
  const isIdentifier = callee.type === 'Identifier'
  if (isIdentifier) {
    return typeof callee.name === 'string' && HOOK_NAME.test(callee.name)
  }
  const isMember = callee.type === 'MemberExpression'
  if (isMember) {
    const name = (callee.property as Node | undefined)?.name

    return isString(name) && HOOK_NAME.test(name)
  }

  return false
}

/**
 * Test whether a member chain starts from a hook call such as `useX().a.b`.
 * @param node Expression to inspect; member expressions recurse into their object while call
 *  expressions test the callee.
 * @returns True when the chain is rooted in a hook call, false for unrelated members and plain
 *  values.
 */
export const rootedInHookCall = (node: unknown): boolean => {
  if (!isNode(node)) return false
  const isHookCall = node.type === 'CallExpression'
  if (isHookCall) return isHookCallee(node.callee)
  const isMemberChain = node.type === 'MemberExpression'
  if (isMemberChain) return rootedInHookCall(node.object)

  return false
}
