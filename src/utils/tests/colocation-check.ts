/**
 * Rule runner of the test placement contract (`rules/test-colocation`): the visited file is
 *  classified once per `Program` and a misplaced or spec-suffixed test reports at the program
 *  node. The classification lives in `test-file.ts`.
 * @file colocation-check.ts
 */

import type { Rule } from 'eslint'

import { asReportNode } from '../components/node.js'
import { isNull } from '../predicates.js'

import { colocationFinding } from './test-file.js'
import type { TestColocationOptions } from './test-shape.js'

/**
 * Reports the placement finding of the visited test file: a `.spec.` file reports the suffix
 *  contract and a non-colocated test reports the colocation contract.
 * @param context Rule context that reports the findings.
 * @param program Program node of the visited file.
 */
export const reportColocation = (context: Rule.RuleContext, program: unknown): void => {
  const filename = context.filename.replaceAll('\\', '/')
  const options = (context.options[0] ?? {}) as TestColocationOptions
  const finding = colocationFinding(filename, options.standalone ?? [])
  const isPlacedFile = !isNull(finding)
  if (!isPlacedFile) return
  context.report({ messageId: finding, node: asReportNode(program) })
}
