/**
 * Guards for the `string` domain: the exact `typeof string` check and its content guard.
 *  This is the only place those operators appear: rule conditions compose them instead of
 *  writing them raw (rule `agentsctl/no-raw-predicates`). Semantics match the operator they
 *  replace, without processing the value.
 * @file string.ts
 */

import { isGreaterThan } from './predicates.js'

export const isString = (value: unknown): value is string => typeof value === 'string'

/**
 * Guard for a string with content: `typeof string` AND not empty.
 * @param value Candidate value that should hold text.
 * @returns True when the value is a non-empty string.
 */
export const isFilled = (
  value: unknown,
): value is string => isString(value) && isGreaterThan(value.length, 0)
