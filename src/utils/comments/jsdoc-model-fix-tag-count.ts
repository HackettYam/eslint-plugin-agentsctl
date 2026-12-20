/**
 * Continuation counting of the tag removal of the ported `eslint-plugin-jsdoc` rules: the
 *  vendor splice count over the tag source lines.
 * @file jsdoc-model-fix-tag-count.ts
 */

import type { JsdocTagWithInline } from '@es-joy/jsdoccomment'

/**
 * Counts the tag source lines a removal drops: the line itself plus the continuation lines
 *  that carry neither a tag opener nor the block closer (the vendor splice count).
 * @param tag Tag whose continuation lines the splice count walks.
 * @param tagIdx Index of the first source line inside `tag.source`.
 * @returns The number of source lines the removal splice covers.
 */
export const countTagContinuations = (
  tag: JsdocTagWithInline,
  tagIdx: number,
): number => {
  let spliceCount = 1
  tag.source.slice(tagIdx + 1).some((line) => {
    const isContinuation = !line.tokens.tag && !line.tokens.end
    if (!isContinuation) {
      return true
    }

    spliceCount += 1

    return false
  })

  return spliceCount
}
