/**
 * Comment attachment for the ported `eslint-plugin-jsdoc` rules: the vendor machinery visits
 *  `*:not(Program)` nodes claiming each comment through `getJSDocComment` (first claim wins,
 *  the reduced export-unwrapping node included) and processes the untracked remainder with a
 *  null node at `Program:exit`. This module wraps that flow over the shared `jsdoc-model`
 *  cache, so the ported checks receive the same comment-node attachment the vendor rules saw.
 * @file jsdoc-model-attach.ts
 */

import { getJSDocComment } from '@es-joy/jsdoccomment'
import type { SourceCode } from 'eslint'

import { isEquals, isRecord } from '../predicates.js'

import { readJsdocBlocks } from './jsdoc-model-cache.js'
import { JSDOC_PARSER_SETTINGS } from './jsdoc-model-constants.js'
import {
  asJsdocComment,
  type JsdocCommentNode,
  type JsdocEntry,
} from './jsdoc-model-types.js'

/**
 * Finds the parsed entry whose comment node is the given one (identity match: the collector
 *  holds the same comment objects the source scan produced, so the `getJSDocComment` tokens
 *  match by reference exactly as the vendor tracking set does).
 * @param sourceCode Source code of the lint pass whose entries are searched.
 * @param comment Comment node the attachment resolved.
 * @returns The matching entry, or `undefined` when the comment is not a parsed JSDoc block.
 */
export const findAttachedEntry = (
  sourceCode: SourceCode,
  comment: unknown,
): JsdocEntry | undefined => {
  const isCommentNode = Boolean(comment) && isRecord(comment) && 'range' in comment
  if (!isCommentNode) {
    return undefined
  }

  const parsedEntries = readJsdocBlocks(sourceCode)
  const commentNode = asJsdocComment(comment)

  const matchesCommentNode = (entry: JsdocEntry): boolean => {
    return isEquals(entry.comment, commentNode)
  }

  return parsedEntries.find(matchesCommentNode)
}

/**
 * Resolves the JSDoc comment attached to a node exactly as the vendor machinery does (the
 *  export wrapper is reduced and the comment must sit within the line-distance window).
 * @param sourceCode Source code of the lint pass.
 * @param node Node whose attached comment is resolved.
 * @returns The attached comment node, or `undefined` when none sits adjacent.
 */
export const resolveAttachedComment = (
  sourceCode: SourceCode,
  node: unknown,
): JsdocCommentNode | undefined => {
  const comment = getJSDocComment(
    sourceCode as never,
    node as never,
    JSDOC_PARSER_SETTINGS,
  )
  const attachedComment = comment ? asJsdocComment(comment) : undefined

  return attachedComment
}
