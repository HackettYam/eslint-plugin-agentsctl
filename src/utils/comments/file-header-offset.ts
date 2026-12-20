/**
 * Offset helpers of the file-header family (`file-header`): the basename
 *  the tag must name, the shebang insertion point and the per-comment
 *  facts the scan walks. Pure pointer arithmetic over the source text.
 * @file file-header-offset.ts
 */

import { isGreaterThanOrEquals } from '../predicates.js'

import type { FileHeaderComment } from './file-header-types.js'

/**
 * Selects the basename the `@file` tag must name: filename without its
 *  directory, with the extension kept.
 * @param filename Filename as ESLint exposes it.
 * @returns Basename of the scanned file with its extension.
 */
const basenameOf = (filename: string): string => {
  const segments = filename.split(/[/\\]/u)
  const [last] = segments.slice(-1)

  return last ?? filename
}

/**
 * Selects the offset where a missing header is inserted: after the shebang
 *  line when present, zero otherwise.
 * @param text Full source text of the scanned file.
 * @returns Insertion offset of the missing-header fix.
 */
const shebangOffsetOf = (text: string): number => {
  const isShebang = text.startsWith('#!')
  if (!isShebang) return 0
  const newline = text.indexOf('\n')

  return newline + 1
}

/**
 * Checks whether one comment starts past the first code node: comments
 *  after it belong to the body, not to the header run.
 * @param comment Comment token in scan order.
 * @param firstCodeOffset Start offset of the first content node.
 * @returns True when the comment lies beyond the first code node.
 */
const isBeyondHeader = (comment: FileHeaderComment, firstCodeOffset: number): boolean => {
  const start = comment.range?.[0] ?? -1

  return isGreaterThanOrEquals(start, firstCodeOffset)
}

/**
 * Measures the offset after one tooling comment: the comment end plus one
 *  row when the comment line widens with a newline.
 * @param text Full source text of the scanned file.
 * @param comment Tooling comment already passed over.
 * @returns Offset where the next comment run or content starts.
 */
const getsToolingOffset = (text: string, comment: FileHeaderComment): number => {
  const end = comment.range?.[1] ?? -1
  const widensLine = text.slice(end).startsWith('\n')
  const newlineTail = widensLine ? 1 : 0

  return end + newlineTail
}

export {
  basenameOf,
  getsToolingOffset,
  isBeyondHeader,
  shebangOffsetOf,
}
