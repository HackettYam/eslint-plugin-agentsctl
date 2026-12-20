/**
 * Tag source-line removal of the comment mutation fixers of the ported
 *  `eslint-plugin-jsdoc` rules: the vendor `removeTag` splice mechanics (continuation
 *  count, delimiter keep-or-collapse, first block line of the tag).
 * @file jsdoc-model-fix-tag-remove.ts
 */

import type { JsdocBlockWithInline, JsdocTagWithInline } from '@es-joy/jsdoccomment'

import { isEquals, isGreaterThanOrEquals } from '../predicates.js'

import {
  JSDOC_OPENER_DELIMITER,
  MIN_TAGS_FOR_DELIMITER_KEEP,
} from './jsdoc-model-constants.js'
import { countTagContinuations } from './jsdoc-model-fix-tag-count.js'
import type { DropTagInput } from './jsdoc-model-fix-tag-types.js'
import { blankTagFields } from './jsdoc-model-fix-tokens.js'

/**
 * Tells whether the tag source line stays in the block: the delimiter stays when the tag
 *  sits on the first line with more tags left or when the closer must survive (the vendor
 *  keep-or-collapse decision).
 * @param input Tag removal input bundle.
 * @param sourceLine Block source line of the tag, when present.
 * @returns True when the line stays and only its tag fields are blanked.
 */
const keepsTagSourceLine = (
  input: DropTagInput,
  sourceLine: JsdocBlockWithInline['source'][number] | undefined,
): boolean => {
  const {
    block,
    removeEmptyBlock,
    sourceIndex,
  } = input
  const { delimiter, end } = sourceLine?.tokens ?? {}
  const keepsOpening = (
    isEquals(sourceIndex, 0)
    && isGreaterThanOrEquals(block.tags.length, MIN_TAGS_FOR_DELIMITER_KEEP)
  )
  const keepsClosing = (
    !removeEmptyBlock
    && (Boolean(end) || isEquals(delimiter, JSDOC_OPENER_DELIMITER))
  )

  return keepsOpening || keepsClosing
}

/**
 * Drops one tag source line from the block: the delimiter stays when the tag sits on the
 *  first line with more tags left or when the closer must survive, otherwise the lines are
 *  spliced out of the block and the tag (the vendor keep-or-collapse decision).
 * @param input Tag removal input bundle.
 */
export const dropTagSourceLines = (input: DropTagInput): void => {
  const {
    block,
    sourceIndex,
    tag,
    tagIdx,
  } = input
  const spliceCount = countTagContinuations(tag, tagIdx)
  const sourceLine = block.source.at(sourceIndex)
  const keepsLine = keepsTagSourceLine(input, sourceLine)
  if (keepsLine) {
    if (sourceLine) {
      blankTagFields(sourceLine.tokens)
    }

    return
  }

  const removeCount = spliceCount + (isEquals(sourceIndex, 0) ? block.source.length : 0)
  block.source.splice(sourceIndex, removeCount)
  tag.source.splice(tagIdx, removeCount)
}

/**
 * Finds the first block source line of a tag and drops it (the vendor `removeTag` loop,
 *  which stops at the first match and leaves the index for the renumbering tail).
 * @param block Block clone the mutation operates over.
 * @param tag Tag whose block lines are searched.
 * @param removeEmptyBlock Whether the whole comment is dropped when it becomes contentless.
 * @returns The block index of the dropped line, `0` when no line matched.
 */
export const dropFirstMatchingSource = (
  block: JsdocBlockWithInline,
  tag: JsdocTagWithInline,
  removeEmptyBlock: boolean,
): number => {
  for (const [tagIdx, src] of tag.source.entries()) {
    const sourceIndex = block.source.findIndex((line) => {
      return isEquals(line.number, src.number)
    })
    if (isEquals(sourceIndex, -1)) {
      continue
    }

    dropTagSourceLines({
      block,
      removeEmptyBlock,
      sourceIndex,
      tag,
      tagIdx,
    })

    return sourceIndex
  }

  return 0
}
