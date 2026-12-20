/**
 * Tag model over the parsed blocks of the ported `eslint-plugin-jsdoc` rules: the preferred
 *  tag-name resolution (the alias table of the TypeScript parser mode, with no tag-name
 *  preference settings at the house defaults) plus the named-tag iterators the checks use.
 *  The alias table lives in `jsdoc-model-tag-table-constants.ts`.
 * @file jsdoc-model-tags.ts
 */

import type { JsdocBlockWithInline } from '@es-joy/jsdoccomment'
import type { Spec } from 'comment-parser'

import { isEquals } from '../predicates.js'

import { TYPE_SCRIPT_TAG_ALIASES } from './jsdoc-model-tag-table-constants.js'

/**
 * Resolves the preferred (canonical) tag name of a tag: the alias entry whose list names the
 *  given tag maps back to its key, and unknown names stay as written.
 * @param tagName Tag name as written in the comment, without the leading at-sign.
 * @returns The canonical name the parser mode accepts for the tag.
 */
export const preferredTagNameFor = (tagName: string): string => {
  const aliasEntry = Object.entries(TYPE_SCRIPT_TAG_ALIASES).find(([, aliases]) => {
    return aliases.includes(tagName)
  })

  return aliasEntry?.[0] ?? tagName
}

/**
 * Collects the block tags whose name matches the canonical name exactly (the vendor `getTags`
 *  semantics: no alias expansion, no case folding).
 * @param block Parsed comment block whose tags are filtered.
 * @param tagName Canonical tag name the filter matches.
 * @returns Tags in block order.
 */
export const tagsNamed = (block: JsdocBlockWithInline, tagName: string): Spec[] => {
  return block.tags.filter((tag) => {
    return isEquals(tag.tag, tagName)
  })
}

/**
 * Tells whether the block carries a tag of the given name, case-insensitively (the vendor
 *  `hasTag` semantics used by the preferred-tag resolution).
 * @param block Parsed comment block whose tags are probed.
 * @param tagName Tag name the probe matches without case.
 * @returns True when a tag with the name is present.
 */
export const hasTagNamed = (block: JsdocBlockWithInline, tagName: string): boolean => {
  const targetName = tagName.toLowerCase()
  const probeTag = (tag: Spec): boolean => {
    return isEquals(tag.tag.toLowerCase(), targetName)
  }

  return block.tags.some(probeTag)
}

/**
 * Runs the handler for each block tag of the canonical name (the vendor `forEachPreferredTag`
 *  semantics at the house defaults: the name is resolved through the alias table and the
 *  block must carry it, otherwise the handler never runs).
 * @param block Parsed comment block whose tags are iterated.
 * @param tagName Tag name resolved to its canonical form before the iteration.
 * @param handler Handler receiving each matching tag in block order.
 */
export const forEachTagNamed = (
  block: JsdocBlockWithInline,
  tagName: string,
  handler: (tag: Spec) => void,
): void => {
  const targetName = preferredTagNameFor(tagName)
  const matchingTags = tagsNamed(block, targetName)

  for (const tag of matchingTags) {
    handler(tag)
  }
}
