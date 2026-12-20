/**
 * Collects the constants of the `magic` family (mechanics of `no-magic-string`): minimum
 *  length of the candidate literal, key and specific borders, and the TS nodes that LIVE in
 *  element value (type casts and non-null) - these do NOT exempt (the inner literal is still a
 *  value); every other `TS*` in the chain means type space, so it is exempt.
 * @file magic-constants.ts
 */

/** Sets the default minimum length required before a literal counts as magic. */
export const DEFAULT_MIN_LENGTH = 4

/** Names the character ceiling of the report-data preview of a flagged value. */
export const PREVIEW_CEILING = 32

/**
 * Lists the declaration and property nodes whose keys are exempt with a DIRECT
 *  child.
 */
export const KEYS_HOLDERS = new Set<string>([
  'MethodDefinition',
  'Property',
  'PropertyDefinition',
])

export const VALUE_TS_NODES = new Set([
  'TSAsExpression',
  'TSInstantiationExpression',
  'TSNonNullExpression',
  'TSSatisfiesExpression',
])
