/**
 * Rule runner of the loop header contract (`rules/no-infinite-loop`): a `for` without an
 *  exit condition reports at the loop node, since the inner break does not declare the
 *  closure.
 * @file infinite-loop.ts
 */

import type { Rule } from 'eslint'

/**
 * Reports the `for` loop that declares no exit condition in its header: the loop termination
 *  belongs to the header as a real condition evaluated on each iteration.
 * @param context Rule context that reports the findings.
 * @param node Loop node visited by the rule listener.
 */
export const reportInfiniteLoop = (context: Rule.RuleContext, node: Rule.Node): void => {
  const isForLoop = node.type === 'ForStatement'
  if (!isForLoop) return
  const hasNoTest = node.test === null
  if (!hasNoTest) return
  context.report({ messageId: 'infinite', node })
}
