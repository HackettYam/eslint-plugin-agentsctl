/**
 * Tracks the chain state for `no-value-linebreak`: does the `MemberExpression` span between
 *  object and property? does the chain (member, call, await) break inside its member part?
 *  Breaks in arguments do not count; a chain broken by `newline-per-chained-call` stays exempt
 *  from the value wrap.
 * @file linebreak-chain.ts
 */

import type { Rule } from 'eslint'

import { isAfterLine, type RangeSpan } from '../ast/range.js'
import { asLooseNode, asReportNode } from '../components/node.js'
import { isNull, isNullish } from '../predicates.js'

/**
 * Checks whether a member expression breaks between its object and property.
 * @param context Rule context that exposes the source tokens of the member.
 * @param member Member expression whose object and property lines are compared.
 * @param chainBreak Injected predicate that reports a break inside the object
 *  chain.
 * @returns `true` when the property starts on a new line or the object breaks.
 */
export function isMemberBroken(
  context: Rule.RuleContext,
  member: Rule.Node,
  chainBreak: (node: Rule.Node) => boolean,
): boolean {
  const isMember = member.type === 'MemberExpression'
  if (!isMember) return false
  const { object, property } = asLooseNode(member)
  const objectNode = asReportNode(object)
  const propertyNode = property as RangeSpan
  const objectLast = context.sourceCode.getLastToken(objectNode)
  const hasParts = !isNull(objectLast)
  if (!hasParts) return false
  const isBreakBeforeProperty = isAfterLine(objectLast, propertyNode)

  return isBreakBeforeProperty || chainBreak(objectNode)
}

/**
 * Checks whether a chain breaks inside its member part, ignoring argument
 *  breaks.
 * @param context Rule context that provides the token lookups for each member.
 * @param node Member, call or await node walked recursively along the chain.
 * @returns `true` when the member part carries a line break.
 */
export function isChainBroken(context: Rule.RuleContext, node: Rule.Node): boolean {
  const { type } = node
  const isAwait = type === 'AwaitExpression'
  if (isAwait) {
    const { argument } = node
    if (isNullish(argument)) return false

    return isChainBroken(context, asReportNode(argument))
  }
  const isCall = type === 'CallExpression'
  const { callee } = asLooseNode(node)
  const child = isCall ? callee : node
  if (isNullish(child)) return false

  return isMemberBroken(
    context,
    asReportNode(child),
    (chainNode) => isChainBroken(context, chainNode),
  )
}
