/**
 * Type shapes of the predicate-owner detection: the resolved owner context shared by the
 *  condition walk.
 * @file owner-types.ts
 */

import type { Rule } from 'eslint'

/**
 * Pair the owning function with the condition name resolved for it, or `null` when unnamed.
 */
export type OwnerContext = { readonly fn: Rule.Node, readonly name: string | null }
