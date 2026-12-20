/**
 * JSDoc finding builders: turn the parsed summary and each supported tag into a quality
 *  finding. Summary and tag checks stay separate so the rule can report every offending
 *  description in source order.
 * @file jsdoc-checks.ts
 */

import { isNull } from '../predicates.js'

import { DESCRIPTION_KINDS } from './jsdoc-budget-constants.js'
import type {
  DescriptionKind,
  ResolvedJsdocQualityOptions,
} from './jsdoc-budget-types.js'
import { budgetIssue } from './jsdoc-budget.js'
import type {
  JsdocIssue,
  JsdocTag,
  ParsedJsdoc,
} from './jsdoc-types.js'

/**
 * Builds the summary finding, including the missing-summary case.
 * @param parsed Parsed JSDoc block whose summary is checked.
 * @param options Resolved quality budgets.
 * @returns Summary finding, or null when the summary passes.
 */
function summaryIssue(
  parsed: ParsedJsdoc,
  options: ResolvedJsdocQualityOptions,
): JsdocIssue | null {
  const { summary } = parsed
  const hasSummary = summary !== ''
  const issue = (
    hasSummary
      ? budgetIssue(
        summary,
        'summary',
        options,
      )
      : 'summaryMissing'
  )
  const isAccepted = isNull(issue)
  if (isAccepted) return null

  return {
    line: 0,
    messageId: issue,
    subject: '',
    text: summary,
  }
}

/**
 * Builds the finding for one supported tag.
 * @param tag Tag whose description is checked.
 * @param options Resolved quality budgets.
 * @returns Tag finding, or null when the tag is unsupported or passes.
 */
function tagIssue(
  tag: JsdocTag,
  options: ResolvedJsdocQualityOptions,
): JsdocIssue | null {
  const { description, name } = tag
  const isSupportedTag = [
    'param',
    'property',
    'returns',
  ].includes(name)
  if (!isSupportedTag) return null
  const {
    param,
    property,
    returns,
  } = DESCRIPTION_KINDS
  const isPropertyTag = name === property
  const isReturnsTag = name === returns
  let kind: DescriptionKind = param
  if (isReturnsTag) kind = returns
  else if (isPropertyTag) kind = property
  const issue = budgetIssue(
    description,
    kind,
    options,
  )
  const isAccepted = isNull(issue)
  if (isAccepted) return null

  return {
    line: tag.line,
    messageId: issue,
    subject: tag.subject,
    text: description,
  }
}

export { summaryIssue, tagIssue }
