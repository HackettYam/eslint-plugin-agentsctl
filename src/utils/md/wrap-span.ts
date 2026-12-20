/**
 * Span mechanics of the markdown wrap family: the required indent per wrapped paragraph, the
 *  span shape it guards and the finder for the shallow continuation lines. The public report
 *  API composes these from `wrap-check.ts`.
 * @file wrap-span.ts
 */

import type { SourceCode } from 'eslint'

import { isLessThan, isLessThanOrEquals } from '../predicates.js'

import { CONTINUATION_INDENT } from './wrap-columns-constants.js'
import { contentColumn, rawIndent } from './wrap-columns.js'
import type { WrapFinding, WrapPosition } from './wrap-shots.js'
import type { WrapSpan } from './wrap-span-types.js'

/**
 * Required indent of the continuation lines: at least the paragraph's
 *  own content column (list-item alignment) and at least two blanks
 *  beyond the parent line's own indent (plain paragraphs wrap under the
 *  parent instead of breaking flush).
 * @param base Zero-based content column of the paragraph's first line.
 * @param first Raw leading indent of the paragraph's first line.
 * @returns Zero-based minimum indent for every continuation line.
 */
export const continuationIndent = (base: number, first: number): number => {
  return Math.max(base, first + CONTINUATION_INDENT)
}

/**
 * Span of one wrapped paragraph: its line range plus the indent the
 *  wrap contract requires. `undefined` marks a single-line paragraph
 *  (no wrap at all, therefore nothing to report).
 * @param position Position span of the translated paragraph node.
 * @param firstLine Raw source text of the paragraph's first line.
 * @returns The wrap span, or `undefined` when the paragraph is single line.
 */
export const wrapSpanOf = (
  position: WrapPosition,
  firstLine: string,
): WrapSpan | undefined => {
  const { end, start } = position
  const isSingleLine = isLessThanOrEquals(end.line, start.line)
  if (isSingleLine) return undefined

  const first = rawIndent(firstLine)
  const expected = continuationIndent(start.column - 1, first)

  return {
    endLine: end.line,
    expected,
    startLine: start.line,
  }
}

/**
 * Shallow continuation lines of the span: every line after the
 *  paragraph's parent line through its close line whose content column
 *  sits below the required indent.
 * @param sourceCode ESLint source code the family reads lines from.
 * @param span Span computed by `wrapSpanOf`.
 * @returns Findings in source order, each naming its source line.
 */
export const shallowFindings = (
  sourceCode: SourceCode,
  span: WrapSpan,
): WrapFinding[] => {
  const findings: WrapFinding[] = []

  for (let lineNo = span.startLine + 1; lineNo <= span.endLine; lineNo += 1) {
    const line = sourceCode.lines[lineNo - 1] ?? ''
    const indent = contentColumn(line)
    const isShallow = isLessThan(indent, span.expected)
    if (!isShallow) continue

    findings.push({
      data: {
        expected: String(span.expected),
        indent: String(indent),
        line: String(lineNo),
      },
    })
  }

  return findings
}
