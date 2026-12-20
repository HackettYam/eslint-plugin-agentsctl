/**
 * Guard the comment text that opens an ESLint directive or inline configuration for
 *  `no-eslint-disable`.
 * @file eslint-directive.ts
 */

import type { Rule } from 'eslint'

/**
 * Recognize a comment value that opens an ESLint directive or inline configuration.
 * @param text Raw comment value, usually carrying a leading space or newline that is trimmed before
 *  the prefix test.
 * @returns True when the trimmed text starts with `eslint ` or `eslint-`, false for ordinary prose.
 */
export const isEslintDirectiveComment = (text: string): boolean => (
  text.trimStart().startsWith('eslint ') || text.trimStart().startsWith('eslint-')
)

/**
 * Reports every ESLint directive comment of the source in document order (the rule entry,
 *  run once at the `Program` visit).
 * @param context Rule context that reports the findings.
 */
export const reportEslintDirectives = (context: Rule.RuleContext): void => {
  for (const comment of context.sourceCode.getAllComments()) {
    if (isEslintDirectiveComment(comment.value)) {
      context.report({ messageId: 'directive', node: comment })
    }
  }
}
