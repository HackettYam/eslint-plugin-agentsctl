/**
 * Run guard of `merge-destructuring`: consecutive declarations with the same source become a
 *  single report whose fix merges the whole run (the range to replace plus the merged pattern).
 *  Consumer: the `rules/merge-destructuring.ts` rule through the original path
 *  `utils/declarations/merge-run.ts`.
 * @file merge-run-check.ts
 */

import type { Rule } from 'eslint'

import { asLooseNode } from '../components/node.js'
import {
  isArray,
  isGreaterThanOrEquals,
  isNull,
} from '../predicates.js'

import {
  mergePlanOf,
  mergedPatternOf,
  runAnchorOf,
} from './merge-run-plan.js'

/**
 * Body statements of the container that holds the node, or null.
 * @param node Node whose parent body is read.
 * @returns Body statement list, or null when the parent has no block body.
 */
const bodyStatementsOf = (node: Rule.Node): readonly unknown[] | null => {
  const { parent } = asLooseNode(node)
  const hasParent = !isNull(parent)
  if (!hasParent) return null
  const { body } = asLooseNode(parent)
  if (!isArray(body)) return null

  return body
}

/**
 * Run guard: consecutive declarations with the same source become one
 *  report whose fix merges the whole run.
 * @param context ESLint rule context used to report findings.
 * @param node Declaration node that anchors the run.
 */
function checkRun(context: Rule.RuleContext, node: Rule.Node): void {
  const statements = bodyStatementsOf(node)
  if (!statements) return
  const anchor = runAnchorOf(node)
  if (!anchor) return
  const firstIndex = statements.indexOf(node)
  const hasIndex = isGreaterThanOrEquals(firstIndex, 0)
  if (!hasIndex) return
  const inputs = {
    anchor,
    body: statements,
    node,
  }
  const plan = mergePlanOf(context, inputs)
  if (!plan) return
  const { range: [start, end] } = plan
  context.report({
    fix: (fixer) => fixer.replaceTextRange(
      [start, end],
      `${anchor.kind} ${mergedPatternOf(plan.properties)} = ${anchor.sourceName}`,
    ),
    messageId: 'splitDestructuring',
    node,
  })
}

export { checkRun }
