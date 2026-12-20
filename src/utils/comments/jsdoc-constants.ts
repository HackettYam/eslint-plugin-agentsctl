/**
 * Constants of the JSDoc quality family: the default budgets applied when the rule has no
 *  overrides. The budget table is the single source of the quality thresholds.
 * @file jsdoc-constants.ts
 */

import type { ResolvedJsdocQualityOptions } from './jsdoc-budget-types.js'

/** Default budgets applied when the rule has no overrides. */
export const JSDOC_QUALITY_DEFAULTS: ResolvedJsdocQualityOptions = {
  minParamWords: 3,
  minPropertyWords: 2,
  minReturnsWords: 3,
  minSummaryWords: 3,
}
