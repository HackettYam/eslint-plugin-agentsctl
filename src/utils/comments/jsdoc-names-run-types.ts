/**
 * Types of the `agentsctl/jsdoc-names` check runner: the thin composition face the rule
 *  module binds (the two visitors as one-expression calls over the family state).
 * @file jsdoc-names-run-types.ts
 */

import type { Rule } from 'eslint'

/** Runner the rule module composes: the two visitors as thin one-expression calls. */
export type NamesRunner = {
  /** Processes the unclaimed entries at program exit (the `null`-node tail). */
  tail: () => void,

  /** Runs the two claims of one visited node (the parameter claim, then the comment claim). */
  visit: (node: Rule.Node) => void,
}
