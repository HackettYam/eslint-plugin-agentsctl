/**
 * Description reads and rewrites of the shared `jsdoc-model` family, ported from the
 *  `eslint-plugin-jsdoc` utils: the block description splice (`setBlockDescription`). The
 *  block description state read (`getDescription`) lives in
 *  `jsdoc-model-description-block.ts` and the per-tag reads and rewrites in
 *  `jsdoc-model-description-tag.ts`.
 * @file jsdoc-model-description.ts
 */

import type { JsdocBlockWithInline } from '@es-joy/jsdoccomment'

import {
  isEquals,
  isGreaterThan,
  isUndefined,
} from '../predicates.js'

import { JSDOC_OPENER_DELIMITER } from './jsdoc-model-constants.js'
import type {
  BlockDescriptionSetter,
  DescriptionRunBounds,
} from './jsdoc-model-description-types.js'
import { seedTokens } from './jsdoc-model-fix-tokens.js'

/**
 * Scans the description run bounds of a block (the vendor `setBlockDescription` loop: the
 *  lines between the opener and the first tag or end token).
 * @param block Parsed block whose description run is scanned.
 * @returns The scanned bounds of the description run.
 */
const scanDescriptionRunBounds = (block: JsdocBlockWithInline): DescriptionRunBounds => {
  const bounds: DescriptionRunBounds = {
    endIdx: undefined,
    info: undefined,
    runLines: [],
    startIdx: undefined,
  }

  for (const [idx, { tokens }] of block.source.entries()) {
    if (isEquals(tokens.delimiter, JSDOC_OPENER_DELIMITER)) {
      continue
    }

    if (isUndefined(bounds.startIdx)) {
      bounds.startIdx = idx
      bounds.info = {
        delimiter: tokens.delimiter,
        postDelimiter: tokens.postDelimiter,
        start: tokens.start,
      }
    }

    if (Boolean(tokens.tag) || Boolean(tokens.end)) {
      bounds.endIdx = idx

      break
    }

    bounds.runLines.push(tokens)
  }

  return bounds
}

/**
 * Replaces the description run of a block in place (the vendor `setBlockDescription`: the
 *  lines between the opener and the first tag or end token are spliced with the setter
 *  output, and nothing is spliced when the block carries no description lines).
 * @param block Parsed block whose description run is replaced.
 * @param setter Rebuilder of the description source lines.
 */
export const setBlockDescription = (
  block: JsdocBlockWithInline,
  setter: BlockDescriptionSetter,
): void => {
  const {
    endIdx,
    info,
    runLines,
    startIdx,
  } = scanDescriptionRunBounds(block)
  const descLines: string[] = []
  const postDelims: string[] = []
  for (const { description, postDelimiter } of runLines) {
    descLines.push(description)
    postDelims.push(postDelimiter)
  }

  const hasDescriptionRun = isGreaterThan(descLines.length, 0)
  const hasResolvedBounds = (
    !isUndefined(info) && !isUndefined(startIdx) && !isUndefined(endIdx)
  )
  if (hasDescriptionRun && hasResolvedBounds) {
    block.source.splice(
      startIdx,
      endIdx - startIdx,
      ...setter({
        descLines,
        info,
        postDelims,
        seedTokens,
      }),
    )
  }
}
