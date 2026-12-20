/**
 * JSDoc prose quality: a block is useful only when its summary names the concrete behavior and
 *  every tag explains the real role of its subject. The checker rejects terse placeholders,
 *  operation-shaped boilerplate and descriptions that only repeat the tag subject; it does not
 *  judge grammar or style, which stay with the author and the formatter. The rule-side Program
 *  scan reports the findings of every JSDoc-shaped comment in source order.
 * @file jsdoc-quality.ts
 */

import type { Rule } from 'eslint'

import { isNull } from '../predicates.js'

import type {
  JsdocQualityOptions,
  ResolvedJsdocQualityOptions,
} from './jsdoc-budget-types.js'
import { summaryIssue, tagIssue } from './jsdoc-checks.js'
import { JSDOC_QUALITY_DEFAULTS } from './jsdoc-constants.js'
import { parseJsdoc } from './jsdoc-parse.js'
import type { JsdocIssue } from './jsdoc-types.js'

/**
 * Collects every prose-quality finding for one JSDoc block.
 * @param body Comment value returned by ESLint.
 * @param options Resolved quality budgets.
 * @returns Findings in source order, each tied to its block line.
 */
function jsdocIssues(
  body: string,
  options: ResolvedJsdocQualityOptions,
): JsdocIssue[] {
  const parsed = parseJsdoc(body)
  const issues = [
    summaryIssue(parsed, options),
    ...parsed.tags.map((tag) => tagIssue(tag, options)),
  ].filter((issue): issue is JsdocIssue => !isNull(issue))

  return issues
}

/**
 * Resolves rule options against the canonical defaults.
 * @param raw Options provided by the ESLint configuration.
 * @returns Complete budget set with defaults applied.
 */
function resolveJsdocQualityOptions(
  raw: JsdocQualityOptions = {},
): ResolvedJsdocQualityOptions {
  return {
    minParamWords: raw.minParamWords ?? JSDOC_QUALITY_DEFAULTS.minParamWords,
    minPropertyWords: raw.minPropertyWords ?? JSDOC_QUALITY_DEFAULTS.minPropertyWords,
    minReturnsWords: raw.minReturnsWords ?? JSDOC_QUALITY_DEFAULTS.minReturnsWords,
    minSummaryWords: raw.minSummaryWords ?? JSDOC_QUALITY_DEFAULTS.minSummaryWords,
  }
}

/**
 * Runs the quality gate over every comment of the file: the JSDoc-shaped blocks report their
 *  summary and tag findings in source order, and the other comment forms stay out.
 * @param context Rule context that reports the findings and reads the option budgets.
 */
function checkJsdocQuality(context: Rule.RuleContext): void {
  const options = resolveJsdocQualityOptions(
    (context.options[0] ?? {}) as JsdocQualityOptions,
  )
  for (const comment of context.sourceCode.getAllComments()) {
    const isJsdoc = comment.type === 'Block' && comment.value.startsWith('*')
    if (!isJsdoc) continue
    for (const issue of jsdocIssues(comment.value, options)) {
      context.report({
        data: { subject: issue.subject, text: issue.text },
        messageId: issue.messageId,
        node: comment,
      })
    }
  }
}

export {
  checkJsdocQuality,
  JSDOC_QUALITY_DEFAULTS,
  jsdocIssues,
  resolveJsdocQualityOptions,
}
