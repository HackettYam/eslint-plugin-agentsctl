/**
 * Traverses the whole function subtree shared by `prefer-param-destructuring`, resolving every
 *  visited node against the access census.
 * @file repeated-census-walk.ts
 */

import { isNode } from '../components/node.js'

import { readMemberOf, readWriteOf } from './repeated-census-read.js'
import type { CensusState, WalkContext } from './repeated-census-types.js'
import type { VariableResolver } from './repeated-types.js'

/**
 * Walks a node and its children, recording every resolved read and write in the
 *  census.
 * @param state Mutable census that collects property groups, unsafe keys and
 *  reassigned parameter variables.
 * @param resolver Lazy resolver that maps each `Identifier` node to the variable
 *  declared in scope.
 * @param context Current node paired with its parent, used to tell reads from
 *  writes.
 */
export const walkNode = (
  state: CensusState,
  resolver: VariableResolver,
  context: WalkContext,
): void => {
  const { parent, value } = context
  if (!isNode(value)) return
  readWriteOf(
    state,
    resolver,
    { parent, value },
  )
  readMemberOf(
    state,
    resolver,
    { parent, value },
  )
  for (const [key, child] of Object.entries(value)) {
    const isParentKey = key === 'parent'
    if (isParentKey) continue
    const children = Array.isArray(child) ? child : [child]
    for (const entry of children) {
      walkNode(
        state,
        resolver,
        { parent: value, value: entry },
      )
    }
  }
}
