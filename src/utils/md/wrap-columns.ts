/**
 * Wrap metrics of the markdown wrap family: the raw indent of one source line (the blanks
 *  before its first character) and the content column a line carries after its leading blanks
 *  and blockquote markers.
 * @file wrap-columns.ts
 */

import { LEADING_BLANKS_PATTERN } from './wrap-columns-constants.js'

/**
 * Tells whether the character at the cursor opens a blockquote marker.
 * @param line Raw source text of the line.
 * @param cursor Zero-based scan position.
 * @returns True when the marker `>` sits at the cursor.
 */
const isQuoteMarker = (line: string, cursor: number): boolean => line[cursor] === '>'

/**
 * Advances past the run of blanks starting at the cursor.
 * @param line Raw source text of the line.
 * @param cursor Zero-based scan start.
 * @returns Zero-based position past the whitespace run.
 */
export const skipBlanks = (line: string, cursor: number): number => {
  const run = LEADING_BLANKS_PATTERN.exec(line.slice(cursor))
  const blanks = run?.[0]?.length ?? 0

  return cursor + blanks
}

/**
 * Measures the content column of one markdown line: leading blanks and
 *  blockquote `>` markers (each followed by its blanks) are skipped, so
 *  a quoted line measures at the quote content column the paragraph
 *  itself starts at.
 * @param line Raw source text of the line.
 * @returns Zero-based column where the line's content starts.
 */
export const contentColumn = (line: string): number => {
  let cursor = skipBlanks(line, 0)

  while (isQuoteMarker(line, cursor)) {
    cursor = skipBlanks(line, cursor + 1)
  }

  return cursor
}

/**
 * Counts the raw leading indent of one source line (no marker
 *  stripping).
 * @param line Raw source text of the line.
 * @returns Zero-based column where the line's first character sits.
 */
export const rawIndent = (line: string): number => {
  return skipBlanks(line, 0)
}
