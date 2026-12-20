/**
 * Scan every comment for shared-line code and report or autofix the block comment that owns
 *  it.
 * @file block-comment.ts
 */

import type { Rule } from 'eslint'

import { typeOf } from '../ast/guards.js'
import { isGreaterThan } from '../predicates.js'

import { commentShapeOf, commentSidesOf } from './block-comment-shape.js'

/**
 * Detect real code in a comment's surrounding text while ignoring whitespace and brace characters.
 * @param text Prefix or suffix text sliced from the comment line; whitespace and `{}` characters
 *  are removed before measuring.
 * @returns True when any non-space, non-brace character remains, false for JSX-only padding.
 */
const hasCode = (text: string): boolean => isGreaterThan(text.replace(/[\s{}]/g, '').length, 0)

/**
 * Report and autofix a block comment that shares its line with code on either side.
 * @param context Rule context used to read source lines and emit the `sharedLine` report with an
 *  insertion fix.
 * @param comment Raw comment candidate; only block comments with a complete shape and code on a
 *  side are reported.
 */
function reportSharedLineComment(context: Rule.RuleContext, comment: unknown): void {
  const shape = commentShapeOf(comment)
  if (!shape) return
  const isBlockComment = typeOf(comment) === 'Block'
  if (!isBlockComment) return
  const sides = commentSidesOf(context, shape)
  const hasPrefixCode = hasCode(sides.prefix)
  const hasSuffixCode = hasCode(sides.suffix)
  if (!hasPrefixCode && !hasSuffixCode) return
  context.report({
    fix: (fixer) => {
      const fixes: Rule.Fix[] = []
      if (hasPrefixCode) fixes.push(fixer.insertTextBeforeRange([shape.startIndex, shape.startIndex], '\n'))
      if (hasSuffixCode) fixes.push(fixer.insertTextAfterRange([shape.endIndex, shape.endIndex], '\n'))

      return fixes
    },
    loc: {
      end: { column: shape.endColumn, line: shape.endLine },
      start: { column: shape.startColumn, line: shape.startLine },
    },
    messageId: 'sharedLine',
  })
}

/**
 * Scan every comment in the file and route each block comment through the shared-line check.
 * @param context Rule context that exposes `sourceCode.getAllComments()` and receives the reports.
 */
export function checkProgram(context: Rule.RuleContext): void {
  for (const comment of context.sourceCode.getAllComments()) {
    reportSharedLineComment(context, comment)
  }
}
