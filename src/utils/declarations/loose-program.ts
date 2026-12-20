/**
 * Program walk of `no-loose-declarations`: the module body statements reach the statement
 *  guard in declaration order, and every loose constant or type reports at its own node. The
 *  statement guard lives in `loose-check.ts`.
 * @file loose-program.ts
 */

import type { Rule } from 'eslint'

import { asLooseNode, asReportNode } from '../components/node.js'
import { asArray } from '../predicates.js'

import { checkStatement } from './loose-check.js'

/**
 * Reports the loose statements of the module body in declaration order: each top-level or
 *  named-export statement reaches the guard unchanged.
 * @param context Rule context that reports the findings.
 * @param program Program node whose module body is walked.
 */
export const reportLooseStatements = (
  context: Rule.RuleContext,
  program: unknown,
): void => {
  for (const statement of asArray(asLooseNode(program).body)) {
    checkStatement(context, asReportNode(statement))
  }
}
