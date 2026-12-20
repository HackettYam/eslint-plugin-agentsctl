/**
 * Inline-tag escape check of `agentsctl/jsdoc-names`, ported from the
 *  `eslint-plugin-jsdoc` `escape-inline-tags` rule at the frozen TypeScript parser mode:
 *  the block-description scan and the per-tag description loop with the live tag mutation.
 *  The fixer branches are omitted at the frozen `enableFixer: false` (the vendor reports
 *  without a fixer there, while the per-tag mutation still escapes the parsed tag live).
 * @file jsdoc-names-escape.ts
 */

import type { Rule } from 'eslint'

import { isEquals } from '../predicates.js'

import { readBlockDescription } from './jsdoc-model-description-block.js'
import {
  setTagDescriptionLine,
  tagDescriptionLines,
} from './jsdoc-model-description-tag.js'
import { reportJsdocFinding } from './jsdoc-model-fix-report.js'
import type { JsdocEntry } from './jsdoc-model-types.js'
import { ESCAPE_SCAN_REGEXES, MESSAGE_IDS } from './jsdoc-names-constants.js'
import {
  escapePartsFor,
  findUnescapedInlineTagName,
  shouldIgnoreMatch,
} from './jsdoc-names-escape-scan.js'
import type { BlockTagFinding, LineScanInput } from './jsdoc-names-escape-types.js'
import { ESCAPE_OPTIONS } from './jsdoc-names-options.js'

/**
 * Collects the unescaped inline tags of one description line (the vendor per-line scan:
 *  the ignore detection runs against the full description text so multi-line inline tags
 *  are recognized).
 * @param input Line scan input bundle.
 */
const collectLineFindings = (input: LineScanInput): void => {
  const {
    findings,
    lineIdx,
    lineStartOffset,
    normalizedDescription,
    text,
  } = input
  const { unescapedInlineTag } = ESCAPE_SCAN_REGEXES
  text.replaceAll(unescapedInlineTag, (match, tagName: string, offset: number) => {
    const isAllowedTag = ESCAPE_OPTIONS.allowedInlineTags.includes(tagName)
    if (isAllowedTag || shouldIgnoreMatch(
      normalizedDescription,
      match,
      lineStartOffset + offset,
    )) {
      return match
    }

    findings.push({
      lineIdx,
      tagName,
    })

    return match
  })
}

/**
 * Collects the unescaped inline tags of the block description (the vendor block scan: the
 *  normalized description split into lines, each scanned with the full-text ignore
 *  detection).
 * @param entry Parsed entry whose description is scanned.
 * @returns Findings in line order.
 */
const scanBlockDescriptionTags = (entry: JsdocEntry): BlockTagFinding[] => {
  const { description } = readBlockDescription(entry.block)
  const normalizedDescription = description.startsWith('\n') ? description.slice(1) : description
  const findings: BlockTagFinding[] = []
  let nextLineStartOffset = 0
  for (const [lineIdx, text] of normalizedDescription.split('\n').entries()) {
    collectLineFindings({
      findings,
      lineIdx,
      lineStartOffset: nextLineStartOffset,
      normalizedDescription,
      text,
    })
    nextLineStartOffset += text.length + 1
  }

  return findings
}

/**
 * Reports the block-description findings (the vendor block loop: one report per unescaped
 *  tag occurrence, anchored one line after the scan line).
 * @param entry Parsed entry the findings anchor at.
 * @param context Rule context that reports the findings.
 * @param findings Findings of the block scan.
 */
const reportBlockFindings = (
  entry: JsdocEntry,
  context: Rule.RuleContext,
  findings: BlockTagFinding[],
): void => {
  for (const finding of findings) {
    reportJsdocFinding(context, entry, {
      data: {
        tagName: finding.tagName,
      },
      jsdocLoc: {
        line: finding.lineIdx + 1,
      },
      messageId: MESSAGE_IDS.inlineTagEscape,
      specRewire: true,
    })
  }
}

/**
 * Runs the tag-description loop of one tag (the vendor per-tag loop: each iteration finds
 *  the first unescaped tag of the description lines, escapes it live on the tag and
 *  reports, until no line carries one).
 * @param entry Parsed entry the findings anchor at.
 * @param context Rule context that reports the findings.
 * @param tag Tag whose description lines are scanned and escaped live.
 */
const runTagDescriptionLoop = (
  entry: JsdocEntry,
  context: Rule.RuleContext,
  tag: JsdocEntry['block']['tags'][number],
): void => {
  let tagName = ''
  while (tagDescriptionLines(tag).some((desc) => {
    tagName = findUnescapedInlineTagName(desc, ESCAPE_OPTIONS.allowedInlineTags)

    return tagName
  })) {
    const [escapeMatcher, escapeSetter] = escapePartsFor(tagName)
    const finalIdx = setTagDescriptionLine(
      tag,
      escapeMatcher,
      escapeSetter,
    )
    const line = finalIdx + (tag.source.at(0)?.number ?? 0)
    reportJsdocFinding(context, entry, {
      data: {
        tagName,
      },
      jsdocLoc: {
        line,
      },
      messageId: MESSAGE_IDS.inlineTagEscape,
      specRewire: true,
    })
  }
}

/**
 * Runs the inline-tag escape checks over one parsed entry (the vendor
 *  `escape-inline-tags` body: the block-description scan first, then the per-tag
 *  description loops, `@example` exempt).
 * @param entry Parsed entry the checks run over.
 * @param context Rule context that reports the findings.
 */
export const runEscapeCheck = (entry: JsdocEntry, context: Rule.RuleContext): void => {
  reportBlockFindings(
    entry,
    context,
    scanBlockDescriptionTags(entry),
  )

  for (const tag of entry.block.tags) {
    const isExampleTag = isEquals(tag.tag, 'example')
    if (isExampleTag) {
      continue
    }

    runTagDescriptionLoop(
      entry,
      context,
      tag,
    )
  }
}
