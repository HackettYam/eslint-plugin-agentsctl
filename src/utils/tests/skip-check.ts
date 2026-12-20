/**
 * Rule runner of the suite-trimming ban (`rules/no-skipped-tests`): each visited call is
 *  classified by `skip-ban.ts` and a trimmed case reports at the call node. The runner keeps
 *  the per-run callee memory of the chained-call dedupe.
 * @file skip-check.ts
 */

import type { Rule } from 'eslint'

import { asLooseNode, asReportNode } from '../components/node.js'
import { isNull } from '../predicates.js'

import { skippedCallKind } from './skip-ban.js'
import type { SkipRunner } from './skip-check-types.js'

/**
 * Creates the runner of the rule module: the chained-call dedupe (one report per
 *  declaration) lives in the closure, and the rule composes the `call` operation as a
 *  one-expression listener.
 * @param context Rule context that reports the findings.
 * @returns The runner with the `call` operation.
 */
export const createSkipRunner = (context: Rule.RuleContext): SkipRunner => {
  /*
   * Chained call (`it.skipIf(flag)(...)`): the inner callee is the SAME
   *  trimmed call; an already-resolved callee node is not reported again
   *  (one report per declaration).
   */
  const coveredCallees = new WeakSet<object>()

  return {
    call: (node) => {
      const callNode = asLooseNode(node)
      if (coveredCallees.has(callNode)) return
      const calleeNode = asReportNode(callNode.callee)
      const isWrappedCall = calleeNode.type === 'CallExpression'
      if (isWrappedCall) coveredCallees.add(calleeNode)
      const what = skippedCallKind(calleeNode)
      const isLooseCall = isNull(what)
      if (isLooseCall) return
      context.report({
        data: { what },
        messageId: 'skippedTest',
        node,
      })
    },
  }
}
