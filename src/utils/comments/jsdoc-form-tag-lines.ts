/**
 * Tag-lines check of `agentsctl/jsdoc-form`, ported from `jsdoc/tag-lines` at the composed
 *  house defaults (`never`, `startLines: 0`, `endLines: 0`, no per-tag overrides): blank
 *  lines between tags report once, and blank lines between the block description and the
 *  first tag report once. The `always` mode branches are dead under the composed defaults
 *  and stay out; the fixers remove the reported blank lines through the absolute line
 *  numbers the parser keeps on every spec line.
 * @file jsdoc-form-tag-lines.ts
 */

import type { Spec } from 'comment-parser'

import { isDefined, isGreaterThan } from '../predicates.js'

import { TRAILING_BLANK_RUN } from './jsdoc-form-constants.js'
import { stringifyJsdocForm } from './jsdoc-form-parse.js'
import { describeBlock } from './jsdoc-form-scan.js'
import type {
  FormCheckParams,
  FormFindingBundle,
  ParsedBlock,
} from './jsdoc-form-types.js'

/**
 * Between-tags probe (`jsdoc/tag-lines` port): the blank lines a tag's source carries belong
 *  to the PREVIOUS tag, so the last blank line of each spec is the between-tags finding.
 * @param tag Tag spec whose source lines the probe walks.
 * @returns Index of the reporting blank line inside the tag source.
 */
const tagBlankIndex = (tag: Spec): number | undefined => {
  let reportIndex: number | undefined
  for (const [idx, { tokens }] of tag.source.entries()) {
    const {
      description,
      end,
      name,
      tag: tagToken,
      type,
    } = tokens
    if (description) reportIndex = undefined
    const isBlank = !tagToken && !name && !type && !description
    if (isBlank && !end) reportIndex = idx
  }

  return reportIndex
}

/**
 * Reports one blank line between tags and removes it through the absolute source line.
 * @param blankIndex Index of the blank line inside the tag source.
 * @param tag Tag spec whose source holds the blank line.
 * @param finding Comment bundle that anchors the report and feeds the fixer.
 */
const reportBlankLine = (blankIndex: number, tag: Spec, finding: FormFindingBundle): void => {
  const {
    block,
    comment,
    context,
  } = finding
  context.report({
    fix: (fixer) => {
      const blankLine = tag.source.at(blankIndex)
      if (!isDefined(blankLine)) return null
      block.source.splice(blankLine.number, 1)

      return fixer.replaceTextRange(comment.range, stringifyJsdocForm(block))
    },
    messageId: 'tagLinesBetween',
    node: comment,
  })
}

/**
 * Description-to-tags probe (`jsdoc/tag-lines` port, `startLines: 0`): the blank-line run
 *  between the description and the first tag reports when the block carries tags.
 * @param block Parsed comment block whose description tail the probe measures.
 * @returns Blank-line count after the description, or `undefined` when none report.
 */
const tagStartBlankCount = (block: ParsedBlock): number | undefined => {
  const hasTags = isGreaterThan(block.tags.length, 0)
  if (!hasTags) return undefined
  const { description } = describeBlock(block)
  const hasContent = (/\S/).test(description)
  if (!hasContent) return undefined
  const [trailingRun] = TRAILING_BLANK_RUN.exec(description) ?? []
  const trailingBlanks = trailingRun?.length ?? 0
  const isReporting = isGreaterThan(trailingBlanks, 0)
  if (!isReporting) return undefined

  return trailingBlanks
}

/**
 * Tag-lines check (`jsdoc/tag-lines` port): blank lines between tags and between the block
 *  description and the first tag report — one finding per comment per check half.
 * @param params Check bundle of the comment under inspection.
 * @param params.block Parsed comment block whose lines the check inspects.
 * @param params.comment Comment node that anchors the finding in source.
 * @param params.context Rule context that reports findings and reads source text.
 */
export const checkTagLines = (params: FormCheckParams): void => {
  const {
    block,
    comment,
    context,
  } = params
  const finding: FormFindingBundle = {
    block,
    comment,
    context,
  }
  for (const tag of block.tags) {
    const blankIndex = tagBlankIndex(tag)
    if (!isDefined(blankIndex)) continue
    reportBlankLine(
      blankIndex,
      tag,
      finding,
    )

    return
  }
  const trailingBlanks = tagStartBlankCount(block)
  if (!isDefined(trailingBlanks)) return
  context.report({
    fix: (fixer) => {
      const { lastDescriptionLine } = describeBlock(block)
      const startLine = lastDescriptionLine - trailingBlanks + 1
      block.source.splice(startLine, trailingBlanks)

      return fixer.replaceTextRange(comment.range, stringifyJsdocForm(block))
    },
    messageId: 'tagLinesStart',
    node: comment,
  })
}
