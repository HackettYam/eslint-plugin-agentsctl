/**
 * Comment scan of the English gates: every file comment is checked in source order, and the
 *  tooling directives stay out (they carry configuration payloads, not prose). The language
 *  decision lives in `language.ts` and the directive forms in `directives.ts`.
 * @file language-scan.ts
 */

import type { Rule } from 'eslint'

import { isDirectiveComment } from './directives.js'
import { isSpanishComment } from './language.js'

/**
 * Reports every Spanish comment of the file in source order: each finding anchors on its own
 *  comment node with the rule's `spanishComment` message.
 * @param context Rule context that reports the findings.
 */
export const checkSpanishComments = (context: Rule.RuleContext): void => {
  for (const comment of context.sourceCode.getAllComments()) {
    if (isDirectiveComment(comment.value)) continue
    if (!isSpanishComment(comment.value)) continue
    context.report({ messageId: 'spanishComment', node: comment })
  }
}
