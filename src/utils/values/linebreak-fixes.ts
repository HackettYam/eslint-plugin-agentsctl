/**
 * Implements the `no-value-linebreak` fixes that collapse whitespace gaps and insert
 *  parenthesis wraps. The gap is replaced rather than extended so no orphan indented line
 *  survives the edit.
 * @file linebreak-fixes.ts
 */

import type { AST, Rule } from 'eslint'

import type { RangeSpan } from '../ast/range.js'
import { isNull, isUndefined } from '../predicates.js'

/**
 * Checks whether the source slice between two offsets holds only whitespace.
 * @param context Rule context whose source text is sliced for the inspected gap.
 * @param start Absolute offset where the inspected source gap begins.
 * @param end Absolute offset where the inspected source gap ends.
 * @returns `true` when the gap contains whitespace only and can collapse safely.
 */
const isBlankGap = (
  context: Rule.RuleContext,
  start: number,
  end: number,
): boolean => (/^\s*$/).test(context.sourceCode.text.slice(start, end))

/**
 * Builds a fixer that replaces the whitespace gap between two tokens with one space.
 * @param context Rule context used to test the gap for non-whitespace content.
 * @param startToken Token whose end offset opens the gap to collapse.
 * @param endToken Token whose start offset closes the gap to collapse.
 * @returns Fix callback that replaces the blank gap, or `null` when a comment or parenthesis blocks
 *  it.
 */
export const gapToSpaceFix = (
  context: Rule.RuleContext,
  startToken: RangeSpan,
  endToken: RangeSpan,
): ((fixer: Rule.RuleFixer) => Rule.Fix) | null => {
  const start = startToken.range?.[1]
  const end = endToken.range?.[0]
  const hasBlankRange = (
    !isUndefined(start) && !isUndefined(end) && isBlankGap(
      context,
      start,
      end,
    )
  )
  if (!hasBlankRange) return null

  return (fixer) => fixer.replaceTextRange([start, end], ' ')
}

/**
 * Builds a fixer that encloses a multiline value in parentheses and closes them on a new line.
 * @param context Rule context used to locate the value's last token and trailing gap.
 * @param firstToken First token of the value, where the opening parenthesis is inserted.
 * @param value Value node whose trailing gap receives the closing parenthesis.
 * @returns Fix callback with the insert and replace edits, or `null` when no blank gap follows the
 *  value.
 */
export const wrapValueFix = (
  context: Rule.RuleContext,
  firstToken: AST.Token,
  value: Rule.Node,
): ((fixer: Rule.RuleFixer) => Rule.Fix[]) | null => {
  const last = context.sourceCode.getLastToken(value)
  const after = context.sourceCode.getTokenAfter(value)
  const hasTokens = !isNull(last) && !isNull(after)
  if (!hasTokens) return null
  const gap = context.sourceCode.text.slice(last.range[1], after.range[0])
  const hasBlankGap = isBlankGap(
    context,
    last.range[1],
    after.range[0],
  )
  if (!hasBlankGap) return null
  const suffix = gap.includes('\n') ? gap.slice(gap.lastIndexOf('\n')) : ''

  return (fixer) => [
    fixer.insertTextBefore(firstToken, '('),
    fixer.replaceTextRange([last.range[1], after.range[0]], `\n)${suffix}`),
  ]
}
