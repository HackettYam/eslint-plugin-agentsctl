/**
 * Tag removal entry of the comment mutation fixers of the ported `eslint-plugin-jsdoc`
 *  rules: the vendor `removeTag` port (the tag source lines are dropped, blanked to keep
 *  the delimiter, or the whole comment is collapsed).
 * @file jsdoc-model-fix-tag.ts
 */

import type { JsdocBlockWithInline } from '@es-joy/jsdoccomment'

import { dropFirstMatchingSource } from './jsdoc-model-fix-tag-remove.js'

/**
 * Renumbers the block source lines after a removal (the vendor tail renumbering, which
 *  starts at the last touched index).
 * @param block Block clone the mutation operates over.
 * @param fromIndex Block index the renumbering starts at.
 * @param firstNumber Line number of the first block source line.
 */
export const renumberBlockSource = (
  block: JsdocBlockWithInline,
  fromIndex: number,
  firstNumber: number,
): void => {
  for (const [idx, src] of block.source.slice(fromIndex).entries()) {
    src.number = firstNumber + fromIndex + idx
  }
}

/**
 * Removes a tag from the block (the vendor `removeTag` port: the first block line of the
 *  tag is dropped or blanked and the block source is renumbered from the touched line).
 * @param block Block clone the mutation operates over.
 * @param tagIndex Index of the tag inside `block.tags`.
 * @param removeEmptyBlock Whether the whole comment is dropped when it becomes contentless.
 */
export const removeTagAt = (
  block: JsdocBlockWithInline,
  tagIndex: number,
  removeEmptyBlock: boolean,
): void => {
  const tag = block.tags.at(tagIndex)
  if (!tag) {
    return
  }

  const firstNumber = block.source.at(0)?.number ?? 0
  const lastIndex = dropFirstMatchingSource(
    block,
    tag,
    removeEmptyBlock,
  )

  renumberBlockSource(
    block,
    lastIndex,
    firstNumber,
  )
}
