/**
 * Deep tag collection for the `agentsctl/jsdoc-names` check: the name/type entries of a tag
 *  with their block index, which the nested (dotted) name validation walks (the vendor
 *  `getJsdocTagsDeep`).
 * @file jsdoc-names-deep.ts
 */

import type { JsdocBlockWithInline } from '@es-joy/jsdoccomment'

import { isEquals } from '../predicates.js'

import { preferredTagNameFor } from './jsdoc-model-tags.js'
import type { DeepTagEntry } from './jsdoc-names-deep-types.js'

/**
 * Collects the block entries of a tag name (resolved through the alias table first, as the
 *  vendor `utils.getJsdocTagsDeep` does), each with its block index.
 * @param block Parsed comment block whose tags are collected.
 * @param tagName Tag name resolved to its canonical form before the collection.
 * @returns Deep entries in block order, empty when the block carries no such tag.
 */
export const getJsdocTagsDeep = (
  block: JsdocBlockWithInline,
  tagName: string,
): DeepTagEntry[] => {
  const canonicalName = preferredTagNameFor(tagName)

  const entries: DeepTagEntry[] = []
  for (const [idx, tag] of block.tags.entries()) {
    const isMatchingTag = isEquals(tag.tag, canonicalName)
    if (!isMatchingTag) continue

    entries.push({
      idx,
      name: tag.name,
      type: tag.type,
    })
  }

  return entries
}
