/**
 * JSDoc tag parsing: separates the tag name from its payload and delegates the param/property
 *  subject extraction to the named-tag helper. The rest of the line becomes the initial
 *  description.
 * @file jsdoc-tag.ts
 */

import { splitNamedTag } from './jsdoc-named-tag.js'
import type { TagNameParts } from './jsdoc-parser-types.js'
import type { JsdocTag } from './jsdoc-types.js'

/**
 * Splits a tag line into its tag name and remaining text.
 * @param text Tag line without the leading `@`.
 * @returns Tag name and the text that follows it.
 */
function splitTagName(text: string): TagNameParts {
  const separator = text.indexOf(' ')
  const isMissingSeparator = separator === -1
  if (isMissingSeparator) return { name: text, rest: '' }

  return {
    name: text.slice(0, separator),
    rest: text.slice(separator + 1).trim(),
  }
}

/**
 * Splits a tag line into its tag name, subject and initial description.
 * @param text Tag line without the leading `@`.
 * @param line Zero-based line index inside the comment block.
 * @returns Parsed tag with the subject separated from the description.
 */
function parseTag(text: string, line: number): JsdocTag {
  const { name, rest } = splitTagName(text)
  const isNamed = [
    'arg',
    'param',
    'prop',
    'property',
  ].includes(name)
  if (!isNamed) {
    return {
      description: rest,
      line,
      name,
      subject: '',
    }
  }
  const { description, subject } = splitNamedTag(rest)

  return {
    description,
    line,
    name,
    subject,
  }
}

export { parseTag }
