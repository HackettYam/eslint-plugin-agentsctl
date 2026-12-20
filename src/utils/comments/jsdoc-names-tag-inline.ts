/**
 * Inline-tag collection and validation for the tag-name check of `agentsctl/jsdoc-names`,
 *  ported from the `eslint-plugin-jsdoc` utils (`getInlineTags`): the inline tags of the
 *  block descriptions and of the tags, each carrying the line anchor the vendor computes.
 * @file jsdoc-names-tag-inline.ts
 */

import type { Rule } from 'eslint'

import { reportJsdocFinding } from './jsdoc-model-fix-report.js'
import type { JsdocEntry } from './jsdoc-model-types.js'
import { MESSAGE_IDS } from './jsdoc-names-constants.js'
import type { InlineTagEntry } from './jsdoc-names-tag-inline-types.js'

/**
 * Finds the block-relative line of an inline tag in the block descriptions (the vendor
 *  block loop: the first description token line containing the inline tag opener, `-1`
 *  when none carries it).
 * @param entry Parsed entry whose descriptions are searched.
 * @param inlineTagName Inline tag name of the entry.
 * @returns The block-relative line, `-1` when no description carries the tag.
 */
const blockLineForInlineTag = (entry: JsdocEntry, inlineTagName: string): number => {
  let line = -1
  for (const { tokens } of entry.block.source) {
    line += 1
    if (tokens.description.includes(`{@${inlineTagName}`)) {
      break
    }
  }

  return line
}

/**
 * Finds the tag-relative line of an inline tag in one tag's descriptions (the vendor tag
 *  loop: the first description token line of the tag containing the inline tag opener,
 *  `0` when none carries it).
 * @param tag Tag whose descriptions are searched.
 * @param inlineTagName Inline tag name of the entry.
 * @returns The tag-relative line, `0` when no description carries the tag.
 */
const tagLineForInlineTag = (tag: JsdocEntry['block']['tags'][number], inlineTagName: string): number => {
  let line = 0
  for (const { number, tokens } of tag.source) {
    if (tokens.description.includes(`{@${inlineTagName}`)) {
      line = number

      break
    }
  }

  return line
}

/**
 * Collects the inline tags of a block with their line anchors (the vendor `getInlineTags`:
 *  the block description inline tags plus every tag's inline tags, each carrying the line
 *  the check reports at).
 * @param entry Parsed entry whose inline tags are collected.
 * @returns Inline tag entries in collection order.
 */
const getInlineTagEntries = (entry: JsdocEntry): InlineTagEntry[] => {
  const entries: InlineTagEntry[] = []

  for (const inlineTag of entry.block.inlineTags) {
    entries.push({
      line: blockLineForInlineTag(entry, inlineTag.tag),
      tag: inlineTag.tag,
    })
  }

  for (const tag of entry.block.tags) {
    for (const inlineTag of tag.inlineTags) {
      entries.push({
        line: tagLineForInlineTag(tag, inlineTag.tag),
        tag: inlineTag.tag,
      })
    }
  }

  return entries
}

/**
 * Reports the inline tags whose names are not in the accepted list (the vendor inline
 *  scan of `check-tag-names`, anchored at the vendor-computed lines).
 * @param entry Parsed entry the findings anchor at.
 * @param context Rule context that reports the findings.
 * @param inlineTags Accepted inline tag names (the vendor option default).
 */
export const reportInvalidInlineTags = (
  entry: JsdocEntry,
  context: Rule.RuleContext,
  inlineTags: readonly string[],
): void => {
  for (const inlineTag of getInlineTagEntries(entry)) {
    const isAccepted = inlineTags.includes(inlineTag.tag)
    if (isAccepted) {
      continue
    }

    reportJsdocFinding(context, entry, {
      data: {
        inlineTagName: inlineTag.tag,
      },
      jsdocLoc: {
        line: inlineTag.line,
      },
      messageId: MESSAGE_IDS.inlineTagInvalidName,
    })
  }
}
