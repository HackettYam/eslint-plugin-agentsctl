/**
 * JSDoc block parser: splits a raw ESLint block-comment body into summary prose and ordered
 *  tags. The line and tag helpers keep the block parser itself small and make the summary/tag
 *  boundary explicit.
 * @file jsdoc-parse.ts
 */

import { cleanLine, parseTags } from './jsdoc-lines.js'
import type { ParsedJsdoc } from './jsdoc-types.js'

/**
 * Checks whether a comment line opens a JSDoc tag.
 * @param line Decorated comment line without leading whitespace.
 * @returns True when the line starts a new JSDoc tag.
 */
function isTagStart(line: string): boolean {
  return line.startsWith('@')
}

/**
 * Collects the summary prose that precedes the first tag.
 * @param lines Decorated lines from the whole comment body.
 * @returns Summary text with continuation lines joined by spaces.
 */
function summaryText(lines: string[]): string {
  const firstTag = lines.findIndex((line) => isTagStart(line))
  const hasTagSection = firstTag !== -1
  const summaryEnd = hasTagSection ? firstTag : lines.length
  const summaryLines = lines.slice(0, summaryEnd)
  const proseLines = summaryLines.filter((line) => line !== '')

  return proseLines.join(' ').trim()
}

/**
 * Parses an ESLint block-comment body into summary and tags.
 * @param body Comment value returned by ESLint (without `/**` and `*\/`).
 * @returns Summary prose and the tag list in source order.
 */
function parseJsdoc(body: string): ParsedJsdoc {
  const lines = body.split('\n').map((line) => cleanLine(line).trim())
  const firstTag = lines.findIndex((line) => isTagStart(line))
  const hasTagSection = firstTag !== -1
  const tagOffset = hasTagSection ? firstTag : 0
  const tagLines = hasTagSection ? lines.slice(firstTag) : []

  return {
    summary: summaryText(lines),
    tags: parseTags(tagLines, tagOffset),
  }
}

export { parseJsdoc }
