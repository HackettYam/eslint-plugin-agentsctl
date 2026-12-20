/**
 * Comment removal fix of the ported `eslint-plugin-jsdoc` rules: the removal branch of the
 *  vendor `makeFix` (the whole comment is dropped, including the line indentation when the
 *  previous line ends with it), shared by the mutation reporter and the raw source fixers.
 * @file jsdoc-model-fix-remove.ts
 */

import type { Rule } from 'eslint'

import { isGreaterThan } from '../predicates.js'

import type { JsdocEntry } from './jsdoc-model-types.js'

/**
 * Builds the removal fix of an empty replacement: the whole comment is dropped, including
 *  the line indentation when the previous line ends with it (the vendor `makeFix` removal
 *  branch, also ported as the vendor `removeJsdocFix`).
 * @param entry Parsed entry the removal operates over.
 * @param fixer ESLint fixer of the applied fix.
 * @returns The removal fix over the comment range.
 */
export const removeCommentFix = (entry: JsdocEntry, fixer: Rule.RuleFixer): Rule.Fix => {
  const { comment } = entry
  const { range } = comment
  const [commentStart, commentEnd] = range
  const lastLineBreakPos = entry.text.slice(0, commentStart).search(/\n[ \t]*$/u)
  if (isGreaterThan(lastLineBreakPos, -1)) {
    return fixer.removeRange([lastLineBreakPos, commentEnd])
  }

  const hasTrailingWhitespace = (/\s/u).test(entry.text.charAt(commentEnd))

  return fixer.removeRange(hasTrailingWhitespace
    ? [commentStart, commentEnd + 1]
    : comment.range)
}
