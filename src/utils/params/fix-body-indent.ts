/**
 * Reads the indentation of the block line so the insert indents from the brace with two extra
 *  spaces.
 * @file fix-body-indent.ts
 */

import type { Rule } from 'eslint'

/**
 * Reads the leading whitespace of the line that contains a given offset.
 * @param context Rule context providing the source text.
 * @param offset Character offset whose line indentation is read.
 * @returns Indentation string of the line, empty when none is found.
 */
export const indentAt = (context: Rule.RuleContext, offset: number): string => {
  const lineStart = context.sourceCode.text.lastIndexOf('\n', offset) + 1
  const match = (/^[ \t]*/).exec(context.sourceCode.text.slice(lineStart))

  return match?.[0] ?? ''
}
