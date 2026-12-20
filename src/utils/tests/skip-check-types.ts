/**
 * Runner shape of the suite-trimming ban (`rules/no-skipped-tests`): the visited-call
 *  operation carries the per-run callee memory of the chained-call dedupe, so the rule
 *  composes one runner per create.
 * @file skip-check-types.ts
 */

import type { Rule } from 'eslint'

/**
 * Describes the runner of the skip ban over the visited calls.
 */
export type SkipRunner = {
  /** Reports the trimmed call reached through one visited node. */
  call: (node: Rule.Node) => void,
}
