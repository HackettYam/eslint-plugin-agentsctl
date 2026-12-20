/**
 * Checker of the docblock wrap family (`docblock-continuation-indent`): walks the block
 *  comments of the program and reports every continuation line that sits shallower than its
 *  run's required indent (the parent content column plus one blank); the scan lives in
 *  `docblock-scan.ts`, the run partition in `docblock-runs.ts` and the tooling directives stay
 *  out of the prose contract.
 * @file docblock-wrap.ts
 */

import type { Rule } from 'eslint'

import { isDefined, isLessThan } from '../predicates.js'

import { isDirectiveComment } from './directives.js'
import { wrapRunsOf } from './docblock-runs.js'
import { contentColumn } from './docblock-scan.js'
import type { DocblockComment } from './docblock-wrap-types.js'

/**
 * Reports every continuation line of one block comment that sits
 *  shallower than the run's required indent (the parent content column
 *  plus one blank); each finding anchors to the comment node and names
 *  the source line through the report data payload.
 * @param context Rule context to report through.
 * @param comment The block comment being checked.
 */
export function checkBlockComment(
  context: Rule.RuleContext,
  comment: DocblockComment,
): void {
  const lines = comment.value.split(/\r?\n/u)
  const runs = wrapRunsOf(lines)
  const commentStartLine = comment.loc?.start.line ?? 0

  for (const run of runs) {
    const expected = run.firstColumn + 1
    for (let offset = run.start + 1; offset <= run.end; offset += 1) {
      const line = lines[offset] ?? ''
      const indent = contentColumn(line)
      const isShallow = isLessThan(indent, expected)
      if (!isShallow) continue

      context.report({
        data: {
          expected: String(expected),
          indent: String(indent),
          line: String(commentStartLine + offset),
        },
        messageId: 'shallowWrap',
        node: comment,
      })
    }
  }
}

/**
 * Walks every block comment of the program and reports its shallow
 *  wrap lines; line comments and tooling directives stay out (they
 *  carry configuration payloads, not prose paragraphs).
 * @param context Rule context to report through.
 */
export function checkSourceComments(context: Rule.RuleContext): void {
  for (const comment of context.sourceCode.getAllComments()) {
    const isBlock = comment.type === 'Block'
    if (!isBlock) continue

    const isDirective = isDirectiveComment(comment.value)
    if (isDirective) continue

    const isLocatable = isDefined(comment.loc)
    if (!isLocatable) continue

    checkBlockComment(context, comment)
  }
}
