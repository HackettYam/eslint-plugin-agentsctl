/**
 * Vendored nullish guards of the plugin: the exact operator semantics they replace
 *  (`isNullish` reads as the idiomatic `== null`). The raw operators appear HERE ONLY (the
 *  exemption that keeps the vendored family self-contained); consumers compose the guards
 *  instead of writing the operators raw.
 * @file nullish.ts
 */

export const isNull = (value: unknown): value is null => value === null

export const isUndefined = (value: unknown): value is undefined => value === undefined

/**
 * Guard for joint absence: `null` OR `undefined` (the idiomatic `== null`).
 * @param value Candidate value that may be absent.
 * @returns True when the value is `null` or `undefined`.
 */
export const isNullish = (value: unknown): value is null | undefined => {
  return value === null || value === undefined
}

/**
 * Guard for presence: neither `null` nor `undefined`, narrowing
 *  `T | null | undefined` to `T`.
 * @param value Candidate value expected to be present.
 * @returns True when the value is neither `null` nor `undefined`.
 */
export const isDefined = <T>(
  value: T | null | undefined,
): value is T => value !== null && value !== undefined
