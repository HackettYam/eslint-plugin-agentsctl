/**
 * Inline-tag scanning of the escape check of `agentsctl/jsdoc-names`, ported from the
 *  `eslint-plugin-jsdoc` `escape-inline-tags` rule: the markdown code-span and
 *  scoped-package guards, the inline-tag name reader, the per-tag escaping pair and the
 *  unescaped-tag finder.
 * @file jsdoc-names-escape-scan.ts
 */

import { isEquals, isGreaterThan } from '../predicates.js'

import { ESCAPE_SCAN_REGEXES, TAG_SETS } from './jsdoc-names-constants.js'
import type { EscapeParts } from './jsdoc-names-escape-types.js'
import { ESCAPE_OPTIONS } from './jsdoc-names-options.js'

/**
 * Tells whether an offset sits inside a markdown code span (the vendor
 *  `isInsideMarkdownCodeSpan`: the span contents exclude their delimiters).
 * @param desc Description text probed.
 * @param index Offset probed inside the text.
 * @returns True when the offset sits inside a code span.
 */
const isInsideMarkdownCodeSpan = (desc: string, index: number): boolean => {
  const { markdownCodeSpan } = ESCAPE_SCAN_REGEXES
  markdownCodeSpan.lastIndex = 0

  let match: RegExpExecArray | null
  while ((match = markdownCodeSpan.exec(desc)) !== null) {
    const [matchText = '', delimiter = ''] = match
    const contentStart = match.index + delimiter.length
    const contentEnd = match.index + matchText.length - delimiter.length
    if (index < contentStart) {
      return false
    }

    if (index < contentEnd) {
      return true
    }
  }

  return false
}

/**
 * Reads the inline tag name an at-sign sits in (the vendor `getInlineTagName`: the
 *  enclosing inline-tag construct, empty when the at-sign carries none).
 * @param desc Description text probed.
 * @param atSignIndex Offset of the at-sign inside the text.
 * @returns The inline tag name, empty when the at-sign sits outside a tag.
 */
const getInlineTagName = (desc: string, atSignIndex: number): string => {
  const INLINE_TAG_OPENER_LENGTH = 2
  const inlineTagStart = desc.lastIndexOf('{@', atSignIndex)
  const isOpenTagFound = !isEquals(inlineTagStart, -1)
  if (!isOpenTagFound) {
    return ''
  }

  const inlineTagEnd = desc.indexOf('}', inlineTagStart)
  const isClosedInFront = !isEquals(inlineTagEnd, -1) && isGreaterThan(inlineTagEnd, atSignIndex)
  if (!isClosedInFront) {
    return ''
  }

  return ((/^\w+/u).exec(desc.slice(inlineTagStart + INLINE_TAG_OPENER_LENGTH)))?.[0] ?? ''
}

/**
 * Tells whether an at-sign match is exempt from escaping (the vendor
 *  `shouldIgnoreMatch`: markdown code spans, and declaration-reference tags of scoped
 *  package references).
 * @param desc Description text probed.
 * @param match The at-sign match text.
 * @param offset Offset of the match inside the text.
 * @returns True when the match stays unescaped.
 */
export const shouldIgnoreMatch = (desc: string, match: string, offset: number): boolean => {
  const atSignIndex = offset + match.lastIndexOf('@')
  const inlineTagName = getInlineTagName(desc, atSignIndex)
  const isDeclarationReference = (
    (
      TAG_SETS.declarationReferenceInlineTags as readonly string[]
    ).includes(inlineTagName)
  )
  const isScopedPackage = ESCAPE_SCAN_REGEXES.scopedPackageName.test(desc.slice(atSignIndex))

  return isInsideMarkdownCodeSpan(desc, atSignIndex) || (isDeclarationReference && isScopedPackage)
}

/**
 * Builds the escaping pair of one inline tag name (the vendor `escapeInlineTags`: the
 *  at-sign matcher and the description replacer at the frozen fix type).
 * @param tagName Inline tag name the pair escapes.
 * @returns The matcher regex and the description replacer.
 */
export const escapePartsFor = (tagName: string): EscapeParts => {
  const regex = new RegExp(`(^|\\s)@${tagName}`, 'gv')

  return [
    regex,
    (description: string): string => {
      return description.replaceAll(regex, (match, prefix: string, offset: number) => {
        if (shouldIgnoreMatch(
          description,
          match,
          offset,
        )) {
          return match
        }

        const isBacktickStyle = isEquals(ESCAPE_OPTIONS.fixType, 'backticks')

        return (
          isBacktickStyle
            ? `${prefix}\`@${tagName}\``
            : `${prefix}\\@${tagName}`
        )
      })
    },
  ]
}

/**
 * Finds the first unescaped inline tag name of a description (the vendor
 *  `getUnescapedInlineTagName`: the allowed list and the ignore guards skip the match).
 * @param desc Description text scanned.
 * @param allowedInlineTags Inline tags accepted unescaped.
 * @returns The first unescaped tag name, empty when none is found.
 */
export const findUnescapedInlineTagName = (
  desc: string,
  allowedInlineTags: readonly string[],
): string => {
  const { unescapedInlineTag } = ESCAPE_SCAN_REGEXES
  unescapedInlineTag.lastIndex = 0

  let match: RegExpExecArray | null
  while ((match = unescapedInlineTag.exec(desc)) !== null) {
    const tagName = match.at(1) ?? ''
    const isAllowedTag = allowedInlineTags.includes(tagName)
    if (isAllowedTag || shouldIgnoreMatch(
      desc,
      match[0],
      match.index,
    )) {
      continue
    }

    return tagName
  }

  return ''
}
