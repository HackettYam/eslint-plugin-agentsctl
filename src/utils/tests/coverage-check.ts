/**
 * Rule runner of the coverage contract (`rules/vitest-coverage-100`): the `test` block of the
 *  config reaches the contract findings and each one reports at the node the builder chose.
 *  The contract walk lives in `coverage-contract.ts` and the finding builders in
 *  `coverage-metrics.ts`.
 * @file coverage-check.ts
 */

import type { Rule } from 'eslint'

import { asLooseNode, asReportNode } from '../components/node.js'

import { coverageFindings, type VitestCoverage100Options } from './coverage-contract.js'
import type { CoverageFinding } from './coverage-object-types.js'

/**
 * Reports each coverage finding at the node the builder chose.
 * @param context Rule context that reports the findings.
 * @param findings Coverage findings of one visited config block.
 */
export const reportCoverageFindings = (
  context: Rule.RuleContext,
  findings: readonly CoverageFinding[],
): void => {
  for (const finding of findings) {
    context.report({
      data: finding.data,
      messageId: finding.messageId,
      node: finding.node,
    })
  }
}

/**
 * Runs the coverage contract over one `Property` visit of the config: only the `test` key
 *  reaches the contract findings, and the resolved options fix the block contract.
 * @param context Rule context that reports the findings.
 * @param node Property node visited in the config file.
 */
export const reportCoverageContract = (
  context: Rule.RuleContext,
  node: Rule.Node,
): void => {
  const { key, value } = asLooseNode(node)
  const namedKey = key as { name?: string, type?: string }
  const isNamedTest = namedKey.type === 'Identifier' && namedKey.name === 'test'
  if (!isNamedTest) return
  const options = (context.options[0] ?? {}) as VitestCoverage100Options
  reportCoverageFindings(context, coverageFindings(asReportNode(value), options))
}
