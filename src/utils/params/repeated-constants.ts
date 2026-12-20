/**
 * Provides the shared constants of the repeated-access census used by
 *  `prefer-param-destructuring`.
 * @file repeated-constants.ts
 */

/**
 * Sets the minimum number of reads of the same property before destructuring is
 *  required.
 */
export const MIN_REPEATED_ACCESSES = 2

/**
 * Lists the type keywords that do not guarantee an object value on entry.
 */
export const UNSAFE_KEYWORDS = new Set([
  'TSAnyKeyword',
  'TSNeverKeyword',
  'TSNullKeyword',
  'TSUndefinedKeyword',
  'TSUnknownKeyword',
  'TSVoidKeyword',
])

