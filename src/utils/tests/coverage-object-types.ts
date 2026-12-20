/**
 * Type shapes of the coverage contract object reader: the property shapes read off an
 *  `ObjectExpression` and the finding record the contract reports.
 * @file coverage-object-types.ts
 */

import type { Rule } from 'eslint'

/** Views an object property as a minimal shape to cast third-party typings. */
export type PropertyShape = { key: { name: string }, value: Rule.Node }

/** Pairs the name and value of one named property. */
export type PropPair = { name: string, value: Rule.Node }

/**
 * Describes a coverage contract finding: message id, report node and
 *  interpolation data.
 */
export type CoverageFinding = {
  data: Record<string, string>,
  messageId: string,
  node: Rule.Node,
}
