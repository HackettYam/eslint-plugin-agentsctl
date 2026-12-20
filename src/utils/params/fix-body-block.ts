/**
 * Collects the block statement, its first statement, the closing brace and the insert anchor
 *  in one pass.
 * @file fix-body-block.ts
 */

import type { Rule } from 'eslint'

import { asReportNode, type Node } from '../components/node.js'
import { isNull } from '../predicates.js'

import { anchorOf, firstStatementOf } from './fix-body-anchor.js'
import type { BlockInfo } from './fix-body-types.js'

/**
 * Gathers the pieces of a block body needed to insert declarations, or null when the body is not a
 *  block.
 * @param context Rule context used to read tokens and comments.
 * @param body Candidate body node checked as a `BlockStatement`.
 * @returns Block information with anchor, first statement and closing brace, or null.
 */
export const blockInfoOf = (context: Rule.RuleContext, body: Node): BlockInfo | null => {
  const isBlock = body.type === 'BlockStatement'
  if (!isBlock) return null
  const first = firstStatementOf(body)
  const closeBrace = context.sourceCode.getLastToken(asReportNode(body))
  const isMissingClose = isNull(closeBrace)
  if (isMissingClose) return null
  const anchorRange = anchorOf(context, first ?? closeBrace)
  const isMissingAnchor = isNull(anchorRange)
  if (isMissingAnchor) return null

  return {
    anchorRange,
    body,
    closeBrace,
    first,
  }
}
