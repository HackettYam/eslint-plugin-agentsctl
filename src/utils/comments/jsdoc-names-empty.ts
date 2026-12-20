/**
 * Empty-tags check of `agentsctl/jsdoc-names`, ported from the `eslint-plugin-jsdoc`
 *  `empty-tags` rule at the frozen TypeScript parser mode: the empty-expected tag
 *  selection (the default lists plus the option tags the block carries) and the
 *  single-line tag rewrite fixer, always live.
 * @file jsdoc-names-empty.ts
 */

import type { Rule } from 'eslint'

import { isEquals } from '../predicates.js'

import { reportJsdocFinding } from './jsdoc-model-fix-report.js'
import { setTagSingleLine } from './jsdoc-model-fix-tag-set.js'
import { commentIndentFor } from './jsdoc-model-indent.js'
import type { JsdocEntry } from './jsdoc-model-types.js'
import { MESSAGE_IDS, TAG_SETS } from './jsdoc-names-constants.js'
import type { EmptyReportInput } from './jsdoc-names-empty-types.js'
import { EMPTY_OPTIONS } from './jsdoc-names-options.js'

/**
 * Collects the block tags the check requires to be empty (the vendor `filterTags`
 *  predicate: the default list, the option tags the block carries, and the non-closure
 *  list at the frozen TypeScript parser mode).
 * @param entry Parsed entry whose tags are filtered.
 * @returns Empty-expected tags in block order.
 */
const collectEmptyExpectedTags = (entry: JsdocEntry): JsdocEntry['block']['tags'] => {
  const blockCarriesTag = (tagName: string): boolean => {
    return entry.block.tags.some((tag) => {
      return isEquals(tag.tag, tagName)
    })
  }

  return entry.block.tags.filter((tag) => {
    const isDefaultEmpty = (TAG_SETS.defaultEmptyTags as readonly string[]).includes(tag.tag)
    const isOptionAdmitted = EMPTY_OPTIONS.tags.includes(tag.tag) && blockCarriesTag(tag.tag)
    const isNotClosureEmpty = (
      (TAG_SETS.emptyIfNotClosureTags as readonly string[])
        .includes(tag.tag)
    )

    return isDefaultEmpty || isOptionAdmitted || isNotClosureEmpty
  })
}

/**
 * Reports one content-bearing empty-expected tag with the single-line rewrite fixer (the
 *  vendor loop body: the final asterisk lines of the block are exempt and the fixer
 *  collapses the tag onto one source line).
 * @param input Report input bundle.
 */
const reportContentBearingTag = (input: EmptyReportInput): void => {
  const {
    context,
    entry,
    key,
    list,
    tag,
  } = input
  const content = tag.name || tag.description || tag.type
  const isFinalAsteriskLine = (
    isEquals(key, list.length - 1)
    && (/^\s*\*+$/u).test(content)
  )
  const hasReportableContent = content.trim() && !isFinalAsteriskLine
  if (!hasReportableContent) {
    return
  }

  const firstTokens = tag.source.at(0)?.tokens
  if (!firstTokens) {
    return
  }

  const tagIndex = entry.block.tags.indexOf(tag)
  reportJsdocFinding(context, entry, {
    data: {
      tagName: tag.tag,
    },
    jsdocLoc: tag,
    messageId: MESSAGE_IDS.tagShouldBeEmpty,
    mutate: (block) => {
      const blockTag = block.tags.at(tagIndex)
      if (!blockTag) {
        return
      }

      setTagSingleLine(blockTag, {
        delimiter: firstTokens.delimiter,
        end: firstTokens.end,
        postName: firstTokens.end ? firstTokens.postName : '',
        start: firstTokens.start,
      }, commentIndentFor(entry))
    },
    specRewire: true,
  })
}

/**
 * Runs the empty-tags checks over one parsed entry (the vendor `empty-tags` body: the
 *  empty-expected tag scan with the always-live single-line fixer).
 * @param entry Parsed entry the checks run over.
 * @param context Rule context that reports the findings.
 */
export const runEmptyCheck = (entry: JsdocEntry, context: Rule.RuleContext): void => {
  const emptyTags = collectEmptyExpectedTags(entry)

  for (const [key, tag] of emptyTags.entries()) {
    reportContentBearingTag({
      context,
      entry,
      key,
      list: emptyTags,
      tag,
    })
  }
}
