/**
 * Description reads and rewrites of the shared `jsdoc-model` family, ported from the
 *  `eslint-plugin-jsdoc` utils: the block description state read (`getDescription`). The
 *  block description splice lives in `jsdoc-model-description.ts` and the per-tag reads and
 *  rewrites in `jsdoc-model-description-tag.ts`.
 * @file jsdoc-model-description-block.ts
 */

import type { JsdocBlockWithInline } from '@es-joy/jsdoccomment'
import type { Tokens } from 'comment-parser'

import { isGreaterThan } from '../predicates.js'

import type { BlockDescription } from './jsdoc-model-description-types.js'

/**
 * Tells whether one source line closes the block description run (the vendor gate: a tag
 *  opener or the end token).
 * @param tokens Tokens of the block source line.
 * @returns True when the line closes the description run.
 */
const isClosingTokenLine = (tokens: Tokens): boolean => {
  return Boolean(tokens.tag) || Boolean(tokens.end)
}

/**
 * Adds one opening description line into the collected lines (the vendor push: every
 *  non-closing line after the opener, with the leading newline filler on the first line).
 * @param descriptions Description lines collected so far.
 * @param tokens Tokens of the block source line.
 * @param idx Zero-based block index of the line.
 */
const pushOpeningDescriptionLine = (
  descriptions: string[],
  tokens: Tokens,
  idx: number,
): void => {
  const isPastOpener = isGreaterThan(idx, 0)
  if (isPastOpener || tokens.description) {
    const filler = descriptions.length > 0 ? '' : '\n'
    descriptions.push(tokens.description || filler)
  }
}

/**
 * Reads the description state of a block (the vendor `getDescription`: the lines before the
 *  first tag or the end token, with the last description line index and the joined text).
 * @param block Parsed block whose description state is read.
 * @returns The description lines, their joined text and the last description line index.
 */
export const readBlockDescription = (block: JsdocBlockWithInline): BlockDescription => {
  const descriptions: string[] = []
  let lastDescriptionLine = 0
  let tagsBegun = false

  block.source.some(({ tokens }, idx) => {
    tagsBegun = tagsBegun || Boolean(tokens.tag)
    const isClosingLine = isGreaterThan(idx, 0) && isClosingTokenLine(tokens)
    if (isClosingLine) {
      lastDescriptionLine = idx - 1
      const isPreTagDescription = !tagsBegun && tokens.description
      if (isPreTagDescription) {
        descriptions.push(tokens.description)
      }

      return true
    }

    pushOpeningDescriptionLine(
      descriptions,
      tokens,
      idx,
    )

    return false
  })

  return {
    description: descriptions.join('\n'),
    descriptions,
    lastDescriptionLine,
  }
}
