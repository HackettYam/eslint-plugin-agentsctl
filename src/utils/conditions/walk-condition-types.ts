/**
 * Type shapes of the condition walk: the injected dispatcher and the logical chain args the
 *  walker threads.
 * @file walk-condition-types.ts
 */

import type { Rule } from 'eslint'

import type { LogicalShape } from './operands.js'
import type { WalkerState } from './walk-state.js'

/** Condition dispatcher type (injected into the logical walk). */
export type WalkConditionFn = (state: WalkerState, node: Rule.Node) => void

/** Logical chain args (dispatcher injected, so no raw refs). */
export type WalkLogicalArgs = {
  logical: LogicalShape,
  node: Rule.Node,
  state: WalkerState,
  walkCondition: WalkConditionFn,
}
