/**
 * Maps a value kind to its public `messageId` and reports each offending node once, even when
 *  several returns share one declaration.
 * @file stability-report.ts
 */

import { isNull } from '../predicates.js'

import { MESSAGE_BY_KIND } from './stability-constants.js'
import type {
  ReportTarget,
  StabilityContext,
  ValueKind,
} from './stability-types.js'

/**
 * Reports the target node with the message of its value kind, skipping stable values and nodes
 *  already reported.
 * @param kind Value kind that selects the `messageId` from `MESSAGE_BY_KIND`.
 * @param target Report target carrying the AST node and the readable label used in the message.
 * @param contextOfValue Stability context providing the rule context and the set of reported nodes.
 */
export const reportValue = (
  kind: ValueKind,
  target: ReportTarget,
  contextOfValue: StabilityContext,
): void => {
  const { label, node } = target
  const { [kind]: messageId } = MESSAGE_BY_KIND
  const isStable = isNull(messageId)
  if (isStable) return
  const { context, reported } = contextOfValue
  const isReported = reported.has(node)
  if (isReported) return
  reported.add(node)
  context.report({
    data: { name: label },
    messageId,
    node,
  })
}
