/**
 * Walk and report of `no-raw-predicates`: walker state, condition dispatcher and the visitors
 *  of named positions (declarator init, assignment RHS, arrow expression body, predicate owner
 *  return). Surface split by responsibility: `walk-state` (state), `walk-report` (report with
 *  fix) and `walk-condition` (logical and binary chains); the surface consumed by the rule
 *  lives here, and `stateOf` keeps resolving from THIS path through a re-export.
 * @file walk.ts
 */

import type { Rule } from 'eslint'

import { asReportNode } from '../components/node.js'

import { isExpressionBody } from './operands.js'
import { isPredicateOwner, namedOwnerOf } from './owner.js'
import { walkCondition } from './walk-condition.js'
import type { WalkerState } from './walk-state-types.js'

export { stateOf } from './walk-state.js'

/**
 * Visitors of the named positions (declarator init, RHS, arrow expression
 *  body, predicate owner return).
 * @param state Walker state shared by every visitor.
 * @returns Node listeners that dispatch each position to the walk.
 */
export const visitorsOf = (state: WalkerState): Rule.NodeListener => {
  return {
    ArrowFunctionExpression(node) {
      const bodyNode = asReportNode(node.body)
      if (isExpressionBody(bodyNode)) walkCondition(state, bodyNode)
    },
    AssignmentExpression(node) {
      walkCondition(state, asReportNode(node.right))
    },
    ReturnStatement(node) {
      const { argument } = node as { argument?: Rule.Node | null | undefined }
      if (!argument) return
      const owner = namedOwnerOf(node)
      if (!owner || !isPredicateOwner(owner.fn, owner.name)) return
      walkCondition(state, argument)
    },
    VariableDeclarator(node) {
      const { init } = node as { init?: Rule.Node | null | undefined }
      if (init) walkCondition(state, init)
    },
  }
}
