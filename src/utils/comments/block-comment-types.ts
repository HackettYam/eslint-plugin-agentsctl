/**
 * Define the comment shapes consumed by `block-comment-own-line`: minimal span, resolved shape
 *  and surrounding side texts.
 * @file block-comment-types.ts
 */

/**
 * Describe the raw comment span with optional `loc` columns and an optional `[start, end]` range.
 */
export type CommentSpan = {
  loc?: {
    end?: { column?: number | undefined, line?: number | undefined } | undefined,
    start?: { column?: number | undefined, line?: number | undefined } | undefined,
  } | null | undefined,
  range?: [number, number] | undefined,
}

/**
 * Describe the fully resolved comment bounds with start/end lines, columns and character indexes.
 */
export type CommentShape = {
  endColumn: number,
  endIndex: number,
  endLine: number,
  startColumn: number,
  startIndex: number,
  startLine: number,
}

/**
 * Describe the source text on both sides of a comment: opening-line prefix and closing-line suffix.
 */
export type CommentSides = {
  prefix: string,
  suffix: string,
}
