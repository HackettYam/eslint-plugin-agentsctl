/**
 * All-jsdocs visit machinery for the ported `eslint-plugin-jsdoc` rules, ported from the
 *  vendor `iterateAllJsdocs` flow: every `*:not(Program)` node claims its attached comment
 *  through the vendor attachment (first claim wins) and the `Program:exit` tail processes
 *  the untracked remainder with a `null` node, so the ported checks see the same
 *  comment-node and node pairs the vendor rules saw.
 * @file jsdoc-model-visit.ts
 */

import type { SourceCode } from 'eslint'

import { findAttachedEntry, resolveAttachedComment } from './jsdoc-model-attach.js'
import { readJsdocBlocks } from './jsdoc-model-cache.js'
import type { JsdocEntry } from './jsdoc-model-types.js'
import type { JsdocVisitState } from './jsdoc-model-visit-types.js'

/**
 * Creates the visit state of one rule instance (the vendor tracked-comment set).
 * @returns Empty visit state for the lint pass.
 */
export const createJsdocVisitState = (): JsdocVisitState => {
  return {
    paramTracked: new WeakSet(),
    tracked: new WeakSet(),
  }
}

/**
 * Claims the JSDoc entry attached to a rule visitor node (the vendor `*:not(Program)`
 *  visitor: the attachment is resolved and the first claim over a comment wins).
 * @param sourceCode Source code of the lint pass.
 * @param node Node of the rule visitor.
 * @param state Visit state of the rule instance.
 * @returns The attached entry, or `undefined` when the node carries no unclaimed comment.
 */
export const claimAttachedEntry = (
  sourceCode: SourceCode,
  node: unknown,
  state: JsdocVisitState,
): JsdocEntry | undefined => {
  const comment = resolveAttachedComment(sourceCode, node)
  if (!comment || state.tracked.has(comment)) {
    return undefined
  }

  state.tracked.add(comment)

  return findAttachedEntry(sourceCode, comment)
}

/**
 * Collects the parsed entries no node claimed (the vendor `Program:exit` tail: the
 *  untracked comments are processed with a `null` node).
 * @param sourceCode Source code of the lint pass.
 * @param state Visit state of the rule instance.
 * @returns Unclaimed parsed entries in comment order.
 */
export const unclaimedJsdocEntries = (
  sourceCode: SourceCode,
  state: JsdocVisitState,
): JsdocEntry[] => {
  return readJsdocBlocks(sourceCode).filter((entry) => {
    return !state.tracked.has(entry.comment)
  })
}
