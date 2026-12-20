/**
 * Computes the trailing text and replacement boundary of the declaration insert, including the
 *  empty-body case.
 * @file fix-body-tail.ts
 */

import { asRanged } from '../components/node.js'
import { isNull } from '../predicates.js'

import type { BlockInfo, TailInfo } from './fix-body-types.js'

/**
 * Chooses the insert tail and boundary depending on whether the body already holds a first
 *  statement.
 * @param info Block information with the first statement and closing brace.
 * @param baseIndent Indentation of the block line, used to close an empty body.
 * @param indent Indentation applied to the inserted declarations.
 * @returns Boundary of the replacement together with its closing text.
 */
export const tailOf = (info: BlockInfo, baseIndent: string, indent: string): TailInfo => {
  const { closeBrace, first } = info
  const isFirstMissing = isNull(first)
  if (isFirstMissing) {
    return { boundary: closeBrace.range[0], tail: `\n${baseIndent}` }
  }
  const { range } = asRanged(first)

  return { boundary: range[0], tail: `\n${indent}` }
}

export type { TailInfo }
