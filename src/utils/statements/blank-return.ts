/**
 * Documents the mechanics of `blank-line-before-return`: the `return` that CLOSES a block
 *  (last statement of a `BlockStatement` or `SwitchCase`) stays separated from the previous
 *  code by one blank line. The fix inserts the gap before the return own comment (when present)
 *  or before the token.
 * @file blank-return.ts
 */

import type { Rule } from 'eslint'

import { endLineOf, startLineOf } from '../comments/blank-export.js'
import {
  asReportNode,
  isNode,
  type Node,
} from '../components/node.js'
import {
  isGreaterThan,
  isLessThan,
  isUndefined,
} from '../predicates.js'

/**
 * Extracts the statement nodes of a block or switch case.
 * @param block Block or `SwitchCase` node whose statements are collected.
 * @returns Array of node statements; empty when the block declares none.
 */
const statementsOf = (block: unknown): Node[] => {
  const isBlock = isNode(block)
  if (!isBlock) return []
  const { body } = block
  if (Array.isArray(body)) return body.filter(isNode)
  const { consequent } = block

  return Array.isArray(consequent) ? consequent.filter(isNode) : []
}

/**
 * Finds the start of the line that contains an offset.
 * @param context Rule context that exposes the source text.
 * @param offset Character offset whose line start is searched backwards.
 * @returns Index of the first character after the previous newline.
 */
const lineStartOf = (context: Rule.RuleContext, offset: number): number => {
  const { sourceCode } = context

  return sourceCode.text.lastIndexOf('\n', offset) + 1
}

/**
 * Walks back over spaces and tabs to find where the preceding whitespace starts.
 * @param context Rule context that exposes the source text characters.
 * @param offset Offset whose leading horizontal whitespace is measured.
 * @returns Offset of the first space or tab before the given position.
 */
const whitespaceStartOf = (context: Rule.RuleContext, offset: number): number => {
  const { sourceCode } = context
  let cursor = offset
  while (cursor > 0) {
    const char = sourceCode.text.charAt(cursor - 1)
    const isSpace = char === ' ' || char === '\t'
    if (!isSpace) break
    cursor -= 1
  }

  return cursor
}

/**
 * Reports and fixes the gap between the previous statement and the closing
 *  return.
 * @param context Rule context used to report the missing blank line and apply
 *  the fix.
 * @param previous Statement that precedes the final return in the block.
 * @param returnNode Return node whose own comment or token anchors the gap.
 */
const checkGap = (
  context: Rule.RuleContext,
  previous: Rule.Node,
  returnNode: Rule.Node,
): void => {
  const previousEndLine = endLineOf(previous)
  const comments = context.sourceCode.getCommentsBefore(returnNode)
  const ownComment = comments.find(
    (comment) => isGreaterThan(startLineOf(comment), previousEndLine),
  )
  const anchor = ownComment ?? returnNode
  const anchorLine = startLineOf(anchor)
  const gapLines = anchorLine - previousEndLine

  /** Blank lines the gap before the closing return must hold (the spacing contract). */
  const MIN_GAP_LINES = 2
  const isMissingBlankLine = isLessThan(gapLines, MIN_GAP_LINES)
  if (!isMissingBlankLine) return
  const isSameLine = isLessThan(gapLines, 1)
  const start = anchor.range?.[0] ?? 0
  context.report({
    fix: (fixer) => {
      if (isSameLine) {
        const whitespaceStart = whitespaceStartOf(context, start)

        return fixer.replaceTextRange([whitespaceStart, start], '\n\n')
      }
      const lineStart = lineStartOf(context, start)

      return fixer.insertTextBeforeRange([lineStart, lineStart], '\n')
    },
    messageId: 'blankLine',
    node: returnNode,
  })
}

/**
 * Checks a block only when its last statement is a return.
 * @param context Rule context forwarded to the gap checker.
 * @param block Block node whose final two statements seed the check.
 */
export const checkStatements = (
  context: Rule.RuleContext,
  block: unknown,
): void => {
  const statements = statementsOf(block)
  const last = statements.at(-1)
  const isReturn = last?.type === 'ReturnStatement'
  if (!isReturn) return

  /** Slot offset of the statement before the closing return. */
  const PREVIOUS_OFFSET = -2
  const previous = statements.at(PREVIOUS_OFFSET)
  const isMissingPrevious = isUndefined(previous)
  if (isMissingPrevious) return
  checkGap(
    context,
    asReportNode(previous),
    asReportNode(last),
  )
}
