/**
 * Constants of the coverage contract family: the four metrics the thresholds must declare at
 *  exactly 100.
 * @file coverage-constants.ts
 */

/** Names the EXACT threshold every coverage metric must hold. */
export const COVERAGE_THRESHOLD = 100

/** Lists the four contract metrics - none of them optional. */
export const COVERAGE_METRICS = [
  'branches',
  'functions',
  'lines',
  'statements',
] as const
