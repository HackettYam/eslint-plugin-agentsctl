/**
 * Type shapes of the shared range family: the token or node carrying a range and loc that the
 *  fixers and line comparisons read.
 * @file range-types.ts
 */

/**
 * Token or node carrying a range and loc (minimal shape for fixes and
 *  lines).
 */
export type RangeSpan = {
  loc?: {
    end?: { line?: number | undefined } | undefined,
    start?: { line?: number | undefined } | undefined,
  } | null | undefined,
  range?: [number, number] | undefined,
}
