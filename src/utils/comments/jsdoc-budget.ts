/**
 * JSDoc word budgets: maps each description family to its minimum content words and turns a
 *  flat or undersized description into the rule message id. The budgets live in
 *  `jsdoc-constants.ts` and the shapes in `jsdoc-types.ts`.
 * @file jsdoc-budget.ts
 */

import { isLessThan } from '../predicates.js'

import { BUDGET_PROP_BY_KIND } from './jsdoc-budget-constants.js'
import type {
  DescriptionKind,
  ResolvedJsdocQualityOptions,
} from './jsdoc-budget-types.js'
import { contentWordCount, isFlatDescription } from './jsdoc-prose.js'

/**
 * Selects the configured budget for one description family.
 * @param kind Description family that selects the budget.
 * @param options Resolved quality budgets.
 * @returns Minimum content words for the family.
 */
function budgetFor(
  kind: DescriptionKind,
  options: ResolvedJsdocQualityOptions,
): number {
  return options[BUDGET_PROP_BY_KIND[kind]]
}

/**
 * Applies the configured word budgets to one description.
 * @param text Description text to evaluate.
 * @param kind Description family that selects the budget.
 * @param options Resolved quality budgets.
 * @returns Finding message id, or null when the description passes.
 */
function budgetIssue(
  text: string,
  kind: DescriptionKind,
  options: ResolvedJsdocQualityOptions,
): string | null {
  if (isFlatDescription(text)) return `${kind}Flat`
  const isTooShort = isLessThan(contentWordCount(text), budgetFor(kind, options))
  if (isTooShort) return `${kind}TooShort`

  return null
}

export { budgetIssue }

export { JSDOC_QUALITY_DEFAULTS } from './jsdoc-constants.js'
