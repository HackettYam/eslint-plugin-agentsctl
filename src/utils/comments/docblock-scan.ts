/**
 * Scan primitives of the docblock wrap family: the blank predicates, the skip walker and the
 *  `*`-aware content column of one docblock value line. The run partition (`docblock-runs.ts`)
 *  and the checker (`docblock-wrap.ts`) compose these against the comment value.
 * @file docblock-scan.ts
 */

/**
 * Tells whether the character at `index` is a blank the strip may skip.
 * @param line Docblock value line being scanned.
 * @param index Zero-based index into the line.
 * @returns True while the strip may consume the character.
 */
function isBlankCharacter(line: string, index: number): boolean {
  return (/[ \t]/u).test(line[index] ?? '')
}

/**
 * Tells whether the docblock line keeps its `*` marker at the position.
 * @param line Docblock value line being scanned.
 * @param index Zero-based scan position.
 * @returns True when one `*` marker sits at the position.
 */
function isMarkerStar(line: string, index: number): boolean {
  return line[index] === '*'
}

/**
 * Advances past the run of blanks at `index`.
 * @param line Docblock value line being scanned.
 * @param index Zero-based scan start.
 * @returns Zero-based index past the whitespace run.
 */
function skipBlanks(line: string, index: number): number {
  let cursor = index

  while (isBlankCharacter(line, cursor)) {
    cursor += 1
  }

  return cursor
}

/**
 * Strips the docblock decoration of one value line: leading whitespace,
 *  an optional `*` marker and the whitespace right after it.
 * @param line Docblock value line being scanned.
 * @returns Zero-based column where the line's sentence content starts.
 */
export function contentColumn(line: string): number {
  let cursor = skipBlanks(line, 0)
  if (isMarkerStar(line, cursor)) {
    cursor = skipBlanks(line, cursor + 1)
  }

  return cursor
}
