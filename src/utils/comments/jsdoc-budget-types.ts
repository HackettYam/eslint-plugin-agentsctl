/**
 * Type shapes of the JSDoc quality budget: the description families and the option surface
 *  the rule resolves. The defaults live in `jsdoc-constants.ts`.
 * @file jsdoc-budget-types.ts
 */

/** Description families that own a distinct word budget. */
type DescriptionKind = 'summary' | 'param' | 'returns' | 'property'

/** Resolved minimum content-word budgets for each description kind. */
type JsdocQualityOptions = {
  /** Minimum content words in a `@param` description (default 3). */
  minParamWords?: number,

  /** Minimum content words in a `@property` description (default 2). */
  minPropertyWords?: number,

  /** Minimum content words in a `@returns` description (default 3). */
  minReturnsWords?: number,

  /** Minimum content words in the block summary (default 3). */
  minSummaryWords?: number,
}

/** Options with defaults applied. */
type ResolvedJsdocQualityOptions = Required<JsdocQualityOptions>

export type {
  DescriptionKind,
  JsdocQualityOptions,
  ResolvedJsdocQualityOptions,
}
