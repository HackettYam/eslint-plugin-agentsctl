/**
 * Rule runner of the single-component contract (`rules/one-component-per-file`): the file
 *  census runs over the module body and every component AFTER the first reports, since the
 *  first stays as the component of the family package. The component detection lives in
 *  `one-per-file-statement.ts` through `one-per-file.ts`.
 * @file one-per-file-check.ts
 */

import type { Rule } from 'eslint'

import { asArray } from '../predicates.js'

import {
  asLooseNode,
  asReportNode,
  isNode,
} from './node.js'
import { statementComponents } from './one-per-file.js'

/**
 * Reports the extra components of the file in declaration order: the first component stays
 *  unreported and every additional one reports at its own node.
 * @param context Rule context that reports the findings.
 * @param program Program node of the visited `.tsx` file.
 */
export const reportExtraComponents = (context: Rule.RuleContext, program: unknown): void => {
  const body = asArray(asLooseNode(program).body)
  const components = body.flatMap((statement) => (
    isNode(statement) ? statementComponents(statement) : []
  ))
  for (const extra of components.slice(1)) {
    context.report({ messageId: 'extraComponent', node: asReportNode(extra) })
  }
}
