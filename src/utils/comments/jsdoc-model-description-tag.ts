/**
 * Per-tag description reads and rewrites of the shared `jsdoc-model` family, ported from
 *  the `eslint-plugin-jsdoc` utils: the tag description lines (`getTagDescription`) and the
 *  per-tag description replacement (`setTagDescription`). The block-level description state
 *  and splice live in `jsdoc-model-description.ts`.
 * @file jsdoc-model-description-tag.ts
 */

import type { Spec, Tokens } from 'comment-parser'

/**
 * Reads the leading description text of one tag source line (the vendor prefix slice: the
 *  post-tag text after a tag opener or the post-delimiter of a bare line).
 * @param tokens Tokens of the tag source line.
 * @returns The leading description text, without its first spacing character.
 */
const lineDescriptionPrefix = (tokens: Tokens): string => {
  const tagLead = tokens.tag ? tokens.postTag : ''
  const isBareLine = !tokens.tag && !tokens.name && !tokens.type
  const bareLead = isBareLine ? tokens.postDelimiter : ''

  return (tagLead || bareLead).slice(1)
}

/**
 * Collects the description text of a tag (the vendor `getTagDescription` at the array
 *  return shape: the leading post-delimiter/post-tag text plus the description and line-end
 *  tokens, stopping after the end token line).
 * @param tag Tag whose source lines are read.
 * @returns Description line texts in block order.
 */
export const tagDescriptionLines = (tag: Spec): string[] => {
  const descriptions: string[] = []
  for (const { tokens } of tag.source) {
    const desc = lineDescriptionPrefix(tokens) + tokens.description + tokens.lineEnd

    if (tokens.end) {
      if (desc) {
        descriptions.push(desc)
      }

      break
    }

    descriptions.push(desc)
  }

  return descriptions
}

/**
 * Replaces the first matching description line of a tag in place (the vendor
 *  `setTagDescription`: the matcher selects the line and the setter rewrites its
 *  description token; the returned index is the matched line, zero when nothing matched).
 * @param tag Tag whose description line is rewritten.
 * @param matcher Matcher tested against every description token.
 * @param setter Rewriter of the matched description text.
 * @returns Zero-based index of the rewritten line, zero when no line matched.
 */
export const setTagDescriptionLine = (
  tag: Spec,
  matcher: RegExp,
  setter: (description: string) => string,
): number => {
  let finalIdx = 0

  for (const [idx, { tokens }] of tag.source.entries()) {
    const isMatchedLine = Boolean(tokens.description) && matcher.test(tokens.description)
    if (isMatchedLine) {
      const source = tag.source.at(idx)
      if (source) {
        source.tokens.description = setter(tokens.description)
      }

      finalIdx = idx

      break
    }
  }

  return finalIdx
}
