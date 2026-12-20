/**
 * Block-content checks of `agentsctl/jsdoc-form`, ported from the `eslint-plugin-jsdoc`
 *  rules they replace at the composed house defaults: `no-blank-blocks` (fixer disabled),
 *  `no-blank-block-descriptions` (no options) and `no-multi-asterisks` (middle and end
 *  prevention, no markdown allowance). Every check reports at most once per comment, the
 *  multi-asterisk loop stops at the first hit like the vendor, and the fixers rebuild the
 *  comment text through the token round trip.
 * @file jsdoc-form-blocks.ts
 */

import type { Tokens } from 'comment-parser'

import {
  isDefined,
  isEquals,
  isGreaterThan,
} from '../predicates.js'

import {
  END_ASTERISKS_MULTILINE,
  END_ASTERISKS_SINGLE_LINE,
  MIDDLE_ASTERISKS,
} from './jsdoc-form-constants.js'
import { stringifyJsdocForm } from './jsdoc-form-parse.js'
import {
  blockDescriptionLines,
  countLeadingBlanks,
  describeBlock,
} from './jsdoc-form-scan.js'
import type {
  FormCheckParams,
  FormFindingBundle,
} from './jsdoc-form-types.js'

/**
 * Middle-line probe (`jsdoc/no-multi-asterisks` port): a description line with no tag, type,
 *  name or closer whose text starts with an asterisk run reports and stops the scan.
 * @param tokens Line tokens the probe classifies.
 * @param finding Comment bundle that anchors the report and feeds the fixer.
 * @returns Whether the line reported a middle finding.
 */
const multiAsteriskMiddleHit = (tokens: Tokens, finding: FormFindingBundle): boolean => {
  const { comment, context } = finding
  const {
    description,
    end,
    name,
    tag,
    type,
  } = tokens
  const isMiddleCandidate = !end && !tag && !type && !name
  const isMiddleHit = isMiddleCandidate && MIDDLE_ASTERISKS.test(description)
  if (!isMiddleHit) return false
  context.report({
    fix: (fixer) => {
      tokens.description = description.replace(MIDDLE_ASTERISKS, '')

      return fixer.replaceTextRange(comment.range, stringifyJsdocForm(finding.block))
    },
    messageId: 'multiAsteriskMiddle',
    node: comment,
  })

  return true
}

/**
 * End-line probe (`jsdoc/no-multi-asterisks` port): the closing line of the block keeps one
 *  asterisk before the closer — whitespace-only asterisk runs on multiline closers are the
 *  vendor's sanctioned shape and stay valid.
 * @param tokens Line tokens the probe classifies.
 * @param finding Comment bundle that anchors the report and feeds the fixer.
 * @returns Whether the line reported an end finding.
 */
const multiAsteriskEndHit = (tokens: Tokens, finding: FormFindingBundle): boolean => {
  const { comment, context } = finding
  const {
    delimiter,
    description,
    end,
  } = tokens
  if (!end) return false
  const isSingleLineBlock = isEquals(delimiter, '/**')
  const endingDelimiter = isSingleLineBlock ? '*' : delimiter
  const pattern = isSingleLineBlock ? END_ASTERISKS_SINGLE_LINE : END_ASTERISKS_MULTILINE
  const [endingRun] = pattern.exec(description + endingDelimiter) ?? []
  const hasTrailingSpaces = !isSingleLineBlock && endingRun && !endingRun.trim()
  const isSkipped = !isDefined(endingRun) || hasTrailingSpaces
  if (isSkipped) return false
  context.report({
    fix: (fixer) => {
      const needsDelimiterDrop = !isSingleLineBlock
      if (needsDelimiterDrop) tokens.delimiter = ''
      tokens.description = (description + endingDelimiter).replace(pattern, '')

      return fixer.replaceTextRange(comment.range, stringifyJsdocForm(finding.block))
    },
    messageId: 'multiAsteriskEnd',
    node: comment,
  })

  return true
}

/**
 * Blank-block check (`jsdoc/no-blank-blocks` port): a block without tags whose description
 *  is only whitespace is an empty block. The composed house default keeps the auto-removal
 *  fixer disabled, so the finding reports without a fix.
 * @param params Check bundle of the comment under inspection.
 * @param params.block Parsed comment block whose lines the check inspects.
 * @param params.comment Comment node that anchors the finding in source.
 * @param params.context Rule context that reports findings and reads source text.
 */
export const checkBlankBlocks = (params: FormCheckParams): void => {
  const {
    block,
    comment,
    context,
  } = params
  const hasTags = isGreaterThan(block.tags.length, 0)
  if (hasTags) return
  const { description } = describeBlock(block)
  const hasContent = Boolean(description.trim())
  if (hasContent) return
  context.report({ messageId: 'blankBlock', node: comment })
}

/**
 * Blank-description check (`jsdoc/no-blank-block-descriptions` port): leading blank lines of
 *  the block description report — all of them when tags follow, and every extra one beyond a
 *  single blank when the description is all blank without tags. The fixer drops those lines.
 * @param params Check bundle of the comment under inspection.
 * @param params.block Parsed comment block whose lines the check inspects.
 * @param params.comment Comment node that anchors the finding in source.
 * @param params.context Rule context that reports findings and reads source text.
 */
export const checkBlankBlockDescriptions = (params: FormCheckParams): void => {
  const {
    block,
    comment,
    context,
  } = params
  const hasTags = isGreaterThan(block.tags.length, 0)
  const descLines = blockDescriptionLines(block)
  const hasDescriptionLines = isGreaterThan(descLines.length, 0)
  if (!hasDescriptionLines) return
  const leadingBlankCount = countLeadingBlanks(descLines)
  const allBlank = isEquals(leadingBlankCount, descLines.length)
  let removeCount = leadingBlankCount
  if (!hasTags && allBlank) removeCount = descLines.length - 1
  const isRemovable = isGreaterThan(removeCount, 0)
  if (!isRemovable) return
  context.report({
    fix: (fixer) => {
      block.source.splice(1, removeCount)

      return fixer.replaceTextRange(comment.range, stringifyJsdocForm(block))
    },
    messageId: 'blankBlockDescription',
    node: comment,
  })
}

/**
 * Multi-asterisk check (`jsdoc/no-multi-asterisks` port, markdown allowance off): a middle
 *  description starting with an asterisk run and a closer carrying trailing asterisks report
 *  — the first hit only, mirroring the vendor single-report loop.
 * @param params Check bundle of the comment under inspection.
 * @param params.block Parsed comment block whose lines the check inspects.
 * @param params.comment Comment node that anchors the finding in source.
 * @param params.context Rule context that reports findings and reads source text.
 */
export const checkMultiAsterisks = (params: FormCheckParams): void => {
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
  for (const { tokens } of block.source) {
    const isMiddleHit = multiAsteriskMiddleHit(tokens, finding)
    if (isMiddleHit) return
    const isEndHit = multiAsteriskEndHit(tokens, finding)
    if (isEndHit) return
  }
}
