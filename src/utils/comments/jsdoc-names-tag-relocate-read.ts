/**
 * Description reads of the property relocation fixer of the tag-name check of
 *  `agentsctl/jsdoc-names`, ported from the `eslint-plugin-jsdoc` `check-tag-names` rule:
 *  the description mover for `@prop` tags and the text probe.
 * @file jsdoc-names-tag-relocate-read.ts
 */

import type { JsdocTagWithInline } from '@es-joy/jsdoccomment'
import type { Tokens } from 'comment-parser'

/**
 * Pushes one tag source line into the collected description lines (the vendor loop body:
 *  the hyphen-stripped tag opener line and the bare lines, `true` when the empty closing
 *  line ends the collection).
 * @param lines Description lines collected so far.
 * @param tokens Tokens of the tag source line.
 * @returns True when the collection ends at this line.
 */
const pushTagDescriptionLine = (lines: string[], tokens: Tokens): boolean => {
  const isClosingEmptyLine = Boolean(tokens.end) && !tokens.tag && !tokens.description
  if (isClosingEmptyLine) {
    return true
  }

  if (tokens.tag) {
    lines.push(tokens.description.replace(/^\s*-\s*/u, ''))

    return false
  }

  lines.push(tokens.description)

  return false
}

/**
 * Reads the description text to move for a `@prop NAME - description` tag (the vendor
 *  `getPropertyTagDescription`: the tag lines with the leading hyphen stripped, `null` when
 *  the tag carries no description).
 * @param tag Property tag whose description text is read.
 * @returns The description text, `null` when the tag carries none.
 */
export const getPropertyTagDescription = (tag: JsdocTagWithInline): string | null => {
  if (!tag.name) {
    return null
  }

  const lines: string[] = []
  tag.source.some(({ tokens }) => {
    return pushTagDescriptionLine(lines, tokens)
  })

  const description = lines.join('\n').trim()

  return description || null
}

/**
 * Tells whether comment text still carries prose after the markers are stripped (the
 *  vendor `commentHasText`).
 * @param commentText Text of the rebuilt comment.
 * @returns True when a line carries non-marker content.
 */
export const commentHasText = (commentText: string): boolean => {
  return commentText.split(/\r?\n/u).some((line) => {
    return (/\S/u).test(line.replaceAll('*', '').replaceAll('/', ''))
  })
}
