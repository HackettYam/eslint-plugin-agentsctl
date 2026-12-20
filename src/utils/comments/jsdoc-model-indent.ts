/**
 * Comment indentation of the ported `eslint-plugin-jsdoc` rules: the vendor
 *  `getIndentAndJSDoc` indent computation (the indentation string the `setTag` fixer
 *  writes at the comment start column).
 * @file jsdoc-model-indent.ts
 */

import { isEquals } from '../predicates.js'

import type { JsdocEntry } from './jsdoc-model-types.js'

/**
 * Resolves the indentation string of a comment start (the vendor `getIndentAndJSDoc`
 *  indent: the comment start column repeated over the first character of the source line,
 *  which falls back to a space when the line does not start with one).
 * @param entry Parsed entry whose comment indentation is resolved.
 * @returns The indentation string at the comment start column.
 */
export const commentIndentFor = (entry: JsdocEntry): string => {
  const { comment, text } = entry
  const lineStart = text.lastIndexOf('\n', comment.range[0] - 1) + 1
  const firstChar = text.charAt(lineStart)
  const isIndentChar = isEquals(firstChar, ' ') || isEquals(firstChar, '\t')

  return (isIndentChar ? firstChar : ' ').repeat(comment.loc.start.column)
}
