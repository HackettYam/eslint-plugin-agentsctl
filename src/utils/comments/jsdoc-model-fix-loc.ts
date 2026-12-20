/**
 * Anchor-to-location resolution of the finding reporter of the ported
 *  `eslint-plugin-jsdoc` rules: the vendor `makeReport` loc semantics (a tag anchor uses the
 *  comment start line plus the tag's first source line, a `{line}` anchor the comment start
 *  line plus the relative line, both at column zero or the comment column plus the given
 *  one).
 * @file jsdoc-model-fix-loc.ts
 */

import type { Spec } from 'comment-parser'

import { isNumber } from '../predicates.js'

import type { AnchorLoc, JsdocLocAnchor } from './jsdoc-model-fix-types.js'
import type { JsdocEntry } from './jsdoc-model-types.js'

/**
 * Tells whether the vendor anchor is a tag (the `Spec` shape carrying `source` lines).
 * @param anchor Vendor anchor of a finding.
 * @returns True when the anchor carries the `source` lines of a comment-parser tag.
 */
const isTagAnchor = (anchor: JsdocLocAnchor): anchor is Spec => {
  return 'source' in anchor && Array.isArray(anchor.source)
}

/**
 * Resolves the anchor column offset: only the `{line}`-shaped anchors may carry a column,
 *  which offsets the comment start column; tag anchors report at column zero.
 * @param anchor Vendor anchor of the finding.
 * @param commentColumn Comment node start column.
 * @returns The report column: the comment start column plus the anchor offset when the
 *  `{line}` anchor carries a numeric column, and zero otherwise.
 */
const resolveAnchorColumn = (anchor: JsdocLocAnchor, commentColumn: number): number => {
  const isColumnCarrying = 'column' in anchor
  if (!isColumnCarrying) {
    return 0
  }

  const { column: anchorColumn } = anchor
  const isNumericColumn = isNumber(anchorColumn)

  return isNumericColumn ? commentColumn + anchorColumn : 0
}

/**
 * Resolves the inline location of a finding from its vendor anchor; no anchor reports
 *  through the comment node itself.
 * @param entry Parsed entry the finding anchors at.
 * @param jsdocLoc Vendor anchor of the finding, when it carries one.
 * @returns The inline location, or `undefined` when the report anchors at the comment node.
 */
export const resolveFindingLoc = (
  entry: JsdocEntry,
  jsdocLoc: JsdocLocAnchor | undefined,
): AnchorLoc | undefined => {
  const { comment } = entry
  if (!jsdocLoc) {
    return undefined
  }

  const relativeLine = (
    isTagAnchor(jsdocLoc)
      ? jsdocLoc.source.at(0)?.number ?? 0
      : jsdocLoc.line
  )
  const column = resolveAnchorColumn(jsdocLoc, comment.loc.start.column)
  const lineNumber = comment.loc.start.line + relativeLine

  return {
    end: { column, line: lineNumber },
    start: { column, line: lineNumber },
  }
}
