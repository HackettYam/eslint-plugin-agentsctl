/**
 * Constants of the JSDoc word budgets: the kind vocabulary (each kind carries its own tag
 *  name, summary excepted) and the budget option prop that holds the minimum of each kind.
 *  The resolved shapes live in `jsdoc-budget-types.ts` and the defaults in
 *  `jsdoc-constants.ts`.
 * @file jsdoc-budget-constants.ts
 */

import type {
  DescriptionKind,
  ResolvedJsdocQualityOptions,
} from './jsdoc-budget-types.js'

/** Names the description-kind vocabulary (the value IS the kind word). */
export const DESCRIPTION_KINDS = {
  param: 'param',
  property: 'property',
  returns: 'returns',
  summary: 'summary',
} as const satisfies Record<DescriptionKind, DescriptionKind>

/**
 * Names the budget option prop that holds the minimum content words of
 *  each description kind.
 */
export const BUDGET_PROP_BY_KIND = {
  param: 'minParamWords',
  property: 'minPropertyWords',
  returns: 'minReturnsWords',
  summary: 'minSummaryWords',
} as const satisfies Record<DescriptionKind, keyof ResolvedJsdocQualityOptions>
