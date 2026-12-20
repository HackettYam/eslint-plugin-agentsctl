/**
 * Measures the span and wrap state of a value to drive the `no-value-linebreak` decisions.
 *  Every check is token based; the reporting guard lives in `linebreak-guards.ts`.
 * @file linebreak-span.ts
 */

import type { AST, Rule } from 'eslint'

import { isGreaterThan, isNull } from '../predicates.js'

/**
 * Compares the anchor's end line with the value's last token line to detect a span.
 * @param context Rule context used to fetch the last token of the value.
 * @param anchor Anchor token whose ending line is the comparison baseline.
 * @param value Value node whose final token line is compared.
 * @returns `true` when the value's last token sits on a later line than the anchor.
 */
export function isSpanningValue(
  context: Rule.RuleContext,
  anchor: AST.Token,
  value: Rule.Node,
): boolean {
  const last = context.sourceCode.getLastToken(value)
  const hasLast = !isNull(last)
  if (!hasLast) return false
  const { loc: { end: { line: anchorLine } } } = anchor
  const { loc: { end: { line: lastLine } } } = last

  return isGreaterThan(lastLine, anchorLine)
}

/**
 * Walks the tokens between two parentheses to detect a group that closes too early.
 * @param context Rule context used to advance tokens through the parenthesized range.
 * @param open Opening parenthesis token where the depth walk starts.
 * @param close Closing parenthesis token that bounds the depth walk.
 * @returns `true` when nesting depth returns to zero before the expected close.
 */
export function hasPrematureClose(
  context: Rule.RuleContext,
  open: AST.Token,
  close: AST.Token,
): boolean {
  let depth = 0
  let cursor: AST.Token | null = open
  while (cursor !== null && cursor.range[0] <= close.range[0]) {
    const isOpener = cursor.value === '('
    const isCloser = cursor.value === ')'
    if (isOpener) depth += 1
    if (isCloser) depth -= 1
    const isZeroBeforeClose = depth === 0 && cursor !== close
    if (isZeroBeforeClose) return true
    cursor = context.sourceCode.getTokenAfter(cursor)
  }

  return false
}

/**
 * Tests whether an opening parenthesis encloses the complete value node.
 * @param context Rule context used to fetch the token after the value.
 * @param open Opening parenthesis token that may start the wrap.
 * @param value Value node the parenthesis must fully cover.
 * @returns `true` when the balanced close lands after the value with no early close.
 */
export function isParenWrapped(
  context: Rule.RuleContext,
  open: AST.Token,
  value: Rule.Node,
): boolean {
  const close = context.sourceCode.getTokenAfter(value)
  const isClosable = !isNull(close)
  if (!isClosable) return false

  return !hasPrematureClose(
    context,
    open,
    close,
  )
}
