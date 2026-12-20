/**
 * Range and loc spans shared by the layout rules: a token or node with positions (minimal
 *  shape for fixers and line comparisons). The span shape lives in `range-types.ts`.
 * @file range.ts
 */

import { isGreaterThan, isUndefined } from '../predicates.js'

import type { RangeSpan } from './range-types.js'

/**
 * Does the `next` token start on a line after the span `start`?
 * @param start Initial span position of the compared range.
 * @param next Following span whose start line is compared.
 * @returns True when the next span starts on a later line.
 */
export function isAfterLine(start: RangeSpan, next: RangeSpan): boolean {
  const startLine = start.loc?.end?.line
  const nextLine = next.loc?.start?.line
  const hasLines = !isUndefined(startLine) && !isUndefined(nextLine)
  if (!hasLines) return false

  return isGreaterThan(nextLine, startLine)
}

export type { RangeSpan } from './range-types.js'
