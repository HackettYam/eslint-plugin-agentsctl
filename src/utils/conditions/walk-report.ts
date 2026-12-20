/**
 * `no-raw-predicates` walker report: replace the raw expression with the universal helper plus
 *  the barrel import, silenced when a local binding shadows the helper.
 * @file walk-report.ts
 */

import type { Rule } from 'eslint'

import { utilsImportFix } from '../imports/barrel.js'
import { isNull } from '../predicates.js'

import { type Suggestion } from './operands.js'
import { replacementOf } from './suggestions.js'
import type { WalkerState } from './walk-state-types.js'

/**
 * Reports a raw comparison and attaches the helper replacement. The import autofix rides
 *  along only when the consumer declared the predicate barrel — without it the fix would
 *  leave an unresolved helper.
 * @param state Walker state providing the report context.
 * @param node Raw comparison node replaced by the helper.
 * @param suggestion Helper suggestion with util and arguments.
 */
function reportRaw(state: WalkerState, node: Rule.Node, suggestion: Suggestion): void {
  const { barrel } = state
  const { util } = suggestion
  const { context } = state
  const hasBarrel = !isNull(barrel)
  const fix = (
    hasBarrel
      ? (fixer: Rule.RuleFixer) => [
        fixer.replaceText(node, replacementOf(suggestion)),
        ...utilsImportFix({
          barrel,
          context,
          fixer,
          names: [util],
        }),
      ]
      : undefined
  )
  context.report({
    data: { util },
    fix,
    messageId: 'raw',
    node,
  })
}

/**
 * Report with autofix: expression replacement plus the barrel import.
 * @param state Walker state that resolves local shadowing.
 * @param node Raw expression node proposed for replacement.
 * @param suggestion Helper suggestion applied when not shadowed.
 */
export function reportUnlessShadowed(
  state: WalkerState,
  node: Rule.Node,
  suggestion: Suggestion,
): void {
  if (state.isShadowed(suggestion)) return
  reportRaw(
    state,
    node,
    suggestion,
  )
}
