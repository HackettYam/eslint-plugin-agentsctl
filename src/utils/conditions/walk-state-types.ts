/**
 * Type shapes of the walk state: the rule option surface and the walker state the
 *  `no-raw-predicates` walk threads across the traversal.
 * @file walk-state-types.ts
 */

import type { Rule } from 'eslint'

import type { PredicateBarrel } from '../imports/barrel-spec.js'

import type {
  Suggestion,
  TextOf,
} from './operands.js'

/** Option surface of the rule. */
export type NoRawPredicatesOptions = {
  ignoreFilePatterns?: string[],

  /** Where the predicate helpers of the project live (fixer import source). */
  predicateBarrel?: PredicateBarrel,
}

/** Walker state shared across the traversal. */
export type WalkerState = {
  /** Barrel location the consumer declared, or `null` when unset (no import autofix). */
  barrel: PredicateBarrel | null,
  context: Rule.RuleContext,
  isShadowed: (suggestion: Suggestion) => boolean,
  text: TextOf,
}
