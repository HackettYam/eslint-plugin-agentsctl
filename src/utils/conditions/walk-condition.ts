/**
 * Condition dispatcher of the `no-raw-predicates` walker: a logical chain (endorsed 2-part
 *  combo → report, otherwise its parts), a negation and a concrete BinaryExpression. The
 *  dispatcher injects itself into the logical chain (a self-range ref, exempt from
 *  `no-use-before-define`).
 * @file walk-condition.ts
 */

import type { Rule } from 'eslint'

import {
  asBinary,
  asLogical,
  isNegation,
  unwrapAll,
} from './operands.js'
import { comboSuggestion, suggestionOf } from './suggestions.js'
import type {
  WalkLogicalArgs,
} from './walk-condition-types.js'
import { reportUnlessShadowed } from './walk-report.js'
import type { WalkerState } from './walk-state-types.js'

/**
 * Walks one node of the binary tree.
 * @param state Walker state shared across the traversal.
 * @param node Binary expression node proposed for a helper.
 */
function walkBinary(state: WalkerState, node: Rule.Node): void {
  const be = asBinary(node)
  if (!be) return
  const suggestion = suggestionOf(be, state.text)
  if (suggestion) {
    reportUnlessShadowed(
      state,
      node,
      suggestion,
    )
  }
}

/**
 * Logical chain: an endorsed 2-part combo is reported, otherwise the walk
 *  descends into both parts.
 * @param args Logical chain data plus the injected dispatcher.
 */
function walkLogical(args: WalkLogicalArgs): void {
  const {
    logical,
    node,
    state,
    walkCondition: walkNext,
  } = args
  const combo = comboSuggestion(logical, state.text)
  if (combo) {
    reportUnlessShadowed(
      state,
      node,
      combo,
    )

    return
  }
  walkNext(state, logical.left)
  walkNext(state, logical.right)
}

/**
 * Walks a condition through wrappers, negations and binary comparisons.
 * @param state Walker state shared across the traversal.
 * @param node Condition node to unwrap and dispatch.
 */
export function walkCondition(state: WalkerState, node: Rule.Node): void {
  const unwrapped = unwrapAll(node)
  const logical = asLogical(unwrapped)
  if (logical) {
    walkLogical({
      logical,
      node: unwrapped,
      state,
      walkCondition,
    })

    return
  }
  if (isNegation(unwrapped)) {
    const { argument } = unwrapped
    if (argument) walkCondition(state, argument)

    return
  }
  walkBinary(state, unwrapped)
}
