/**
 * Build the comment shape and side texts required by `block-comment-own-line`, normalizing
 *  incomplete parser typings.
 * @file block-comment-shape.ts
 */

import type { Rule } from 'eslint'

import { isUndefined } from '../predicates.js'

import type {
  CommentSides,
  CommentShape,
  CommentSpan,
} from './block-comment-types.js'

/**
 * Read one source line by its one-based number and return an empty string when it is missing.
 * @param context Rule context whose `sourceCode.lines` array supplies the raw line text.
 * @param line One-based line number to fetch; the helper subtracts one before indexing the source
 *  lines.
 * @returns Raw text of the requested line, or `''` when the line falls outside the file.
 */
const lineTextOf = (context: Rule.RuleContext, line: number): string => (
  context.sourceCode.lines[line - 1] ?? ''
)

/**
 * Normalize a raw comment into the complete shape needed by the shared-line scanner.
 * @param comment Comment object harvested from the source; its `loc` columns and `range` pair are
 *  copied when all six values exist.
 * @returns Six-field comment shape with start/end lines, columns and indexes, or `null` when any
 *  value is missing.
 */
export function commentShapeOf(comment: unknown): CommentShape | null {
  const span = comment as CommentSpan
  const startLine = span.loc?.start?.line
  const endLine = span.loc?.end?.line
  const startColumn = span.loc?.start?.column
  const endColumn = span.loc?.end?.column
  const startIndex = span.range?.[0]
  const endIndex = span.range?.[1]
  const hasShape = (
    !isUndefined(startLine)
    && !isUndefined(endLine)
    && !isUndefined(startColumn)
    && !isUndefined(endColumn)
    && !isUndefined(startIndex)
    && !isUndefined(endIndex)
  )
  if (!hasShape) return null

  return {
    endColumn,
    endIndex,
    endLine,
    startColumn,
    startIndex,
    startLine,
  }
}

/**
 * Slice the source text before and after a comment to expose code sharing its lines.
 * @param context Rule context that provides the source line array used for both slices.
 * @param shape Normalized comment bounds; its start/end lines and columns drive the slices, and
 *  single-line comments reuse one line.
 * @returns `prefix` text left of the opening and `suffix` text right of the closing marker.
 */
export function commentSidesOf(context: Rule.RuleContext, shape: CommentShape): CommentSides {
  const { endLine, startLine } = shape
  const isSingleLine = startLine === endLine
  const startText = lineTextOf(context, startLine)
  const endText = isSingleLine ? startText : lineTextOf(context, endLine)

  return {
    prefix: startText.slice(0, shape.startColumn),
    suffix: endText.slice(shape.endColumn),
  }
}
