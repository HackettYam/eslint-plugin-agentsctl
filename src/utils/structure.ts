/**
 * Shape guards over `unknown`: callable, record and array, with their fields validated
 *  afterwards. Semantics match the operator or API they replace. Single location: rule
 *  conditions compose them instead of declaring their own (rule
 *  `agentsctl/no-raw-predicates`). Note on `isRecord`: it excludes `null` (raw
 *  `typeof x === 'object'` accepts it by language design, and the house treats that case as
 *  the bug).
 * @file structure.ts
 */

/**
 * Guard for functions: any callable value, with safe contravariant params.
 * @param value Candidate value that may be callable.
 * @returns True when the value is a function.
 */
export const isFunction = (
  value: unknown,
): value is (...args: never[]) => unknown => typeof value === 'function'

/**
 * Shape guard for a plain object that keeps `unknown` (fields are validated
 *  later).
 * @param value Candidate value that may be a plain object.
 * @returns True when the value is a non-null object.
 */
export const isRecord = (
  value: unknown,
): value is Record<string, unknown> => typeof value === 'object' && value !== null

/**
 * Guard for an array of `unknown` (`JSON.parse` returns `any`; `unknown[]` is
 *  safe).
 * @param value Candidate value that may be an array.
 * @returns True when the value is an array of unknown entries.
 */
export const isArray = (value: unknown): value is unknown[] => Array.isArray(value)

/**
 * Reads an array-shaped field off the loose AST: the field is `unknown` at the walk surface and
 *  the boundary guarantees the array shape (a missing or non-array field falls back to the
 *  empty array, so the scan reads no entries).
 * @param value Field value read from a loose node or an unknown walk branch.
 * @returns The value as an array of unknown entries, or the empty array.
 */
export const asArray = (value: unknown): unknown[] => (isArray(value) ? value : [])
