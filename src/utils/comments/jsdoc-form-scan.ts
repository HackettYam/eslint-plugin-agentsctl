/**
 * Block scans for `agentsctl/jsdoc-form`: the joined description ported from the
 *  `eslint-plugin-jsdoc` description helper (blank runs between prose survive the join, which
 *  the tag-lines check measures) and the leading-blank counter the blank-description check
 *  reuses.
 * @file jsdoc-form-scan.ts
 */

import { isEquals, isLessThan } from '../predicates.js'

import { WHITESPACE_LINE } from './jsdoc-form-constants.js'
import type { BlockDescription, ParsedBlock } from './jsdoc-form-types.js'

/**
 * Joins the block description lines (verbatim port of the `eslint-plugin-jsdoc` description
 *  helper): blank lines between prose count, so the trailing-newline runs the tag-lines
 *  check measures survive the join.
 * @param block Parsed comment block whose description lines are joined.
 * @returns Joined description plus the index of its last source line.
 */
export const describeBlock = (block: ParsedBlock): BlockDescription => {
  const descriptions: string[] = []
  let lastDescriptionLine = 0
  let tagsBegun = false
  block.source.some(({ tokens }, idx) => {
    const {
      description,
      end,
      tag,
    } = tokens
    if (tag) tagsBegun = true
    if (idx && (tag || end)) {
      lastDescriptionLine = idx - 1
      if (!tagsBegun && description) descriptions.push(description)

      return true
    }
    if (!tagsBegun && (idx || description)) {
      descriptions.push(description || (descriptions.length ? '' : '\n'))
    }

    return false
  })

  return {
    description: descriptions.join('\n'),
    lastDescriptionLine,
  }
}

/**
 * Counts the leading whitespace-only lines of a description line list.
 * @param lines Description lines the counter walks from the first entry.
 * @returns Count of leading blank lines before the first content line.
 */
export const countLeadingBlanks = (lines: readonly string[]): number => {
  let count = 0
  while (isLessThan(count, lines.length)) {
    const line = lines[count] ?? ''
    const isBlank = WHITESPACE_LINE.test(line)
    if (!isBlank) break
    count += 1
  }

  return count
}

/**
 * Collects the block-description lines: the entries before the first tag or the closing
 *  delimiter (the opener line stays out).
 * @param block Parsed comment block whose description lines are collected.
 * @returns Description token texts in source order.
 */
export const blockDescriptionLines = (block: ParsedBlock): string[] => {
  const descLines: string[] = []
  for (const { tokens } of block.source) {
    const {
      delimiter,
      description,
      end,
      tag,
    } = tokens
    const isBlockOpener = isEquals(delimiter, '/**')
    if (isBlockOpener) continue
    const isBoundary = Boolean(tag || end)
    if (isBoundary) break
    descLines.push(description)
  }

  return descLines
}
