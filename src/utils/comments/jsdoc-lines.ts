/**
 * JSDoc line handling: strips the comment decoration, folds continuation lines into the
 *  preceding tag and keeps the summary/tag boundary exact even when a block uses inline `/**
 *  ... *\/` syntax.
 * @file jsdoc-lines.ts
 */

import { isUndefined } from '../predicates.js'

import { parseTag } from './jsdoc-tag.js'
import type { JsdocTag } from './jsdoc-types.js'

/**
 * Strips the comment decoration from one physical line.
 * @param line Raw line taken from an ESLint block comment.
 * @returns Line content without the leading asterisk and padding.
 */
function cleanLine(line: string): string {
  const withoutIndent = line.replace(/^\s*/u, '')
  const withoutMarker = (
    withoutIndent.startsWith('*')
      ? withoutIndent.slice(1)
      : withoutIndent
  )
  const withoutPadding = (
    withoutMarker.startsWith(' ')
      ? withoutMarker.slice(1)
      : withoutMarker
  )

  return withoutPadding.replace(/\s+$/u, '')
}

/**
 * Appends continuation prose to the most recent tag.
 * @param tags Tags parsed so far, mutated in place.
 * @param line Continuation line without its comment decoration.
 */
function appendContinuation(tags: JsdocTag[], line: string): void {
  const last = tags.at(-1)
  const hasPreviousTag = !isUndefined(last)
  if (!hasPreviousTag) return
  last.description = `${last.description} ${line}`.trim()
}

/**
 * Parses the tag section of a comment body.
 * @param lines Decorated lines after the first tag.
 * @param offset Zero-based line index where the tag section starts.
 * @returns Tags in source order with their continuation prose.
 */
function parseTags(lines: string[], offset: number): JsdocTag[] {
  const tags: JsdocTag[] = []
  for (const [index, line] of lines.entries()) {
    const isTagLine = line.startsWith('@')
    if (isTagLine) {
      tags.push(parseTag(line.slice(1), offset + index))
      continue
    }
    const isBlankLine = line === ''
    if (!isBlankLine) appendContinuation(tags, line)
  }

  return tags
}

export { cleanLine, parseTags }
