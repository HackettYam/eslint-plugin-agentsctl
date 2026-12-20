/**
 * Bad-block check of `agentsctl/jsdoc-form`, ported from `jsdoc/no-bad-blocks` at the default
 *  options: a multi-line comment whose opener is not the JSDoc shape (one or three-plus
 *  asterisks) is reported when it carries reportable tags — the directive comments (ESLint
 *  and the TypeScript/LibreJS tag set) stay valid, and the fixer rewrites the opener.
 * @file jsdoc-form-bad-blocks.ts
 */

import { parse } from 'comment-parser'

import { isDefined, isGreaterThan } from '../predicates.js'

import {
  BAD_BLOCK_IGNORED_TAGS,
  COMMENT_EXTRA_ASTERISK_OPENER,
  COMMENT_PLAIN_OPENER,
  PLAIN_OPENER_LENGTH,
  type BadBlockOpenerState,
} from './jsdoc-form-bad-block-constants.js'
import type { FormCheckParams } from './jsdoc-form-types.js'

/**
 * Classifies a non-JSDoc opener for the normalized parse (vendor splice semantics): ESLint
 *  directive comments and openers with no parse value stay out of the candidate set.
 * @param raw Raw comment text from opener through closing marker.
 * @returns Opener state, or `undefined` when the comment is exempt from the check.
 */
const badBlockOpenerState = (raw: string): BadBlockOpenerState | undefined => {
  const initialText = raw.replace(COMMENT_PLAIN_OPENER, '').trimStart()
  const isEslintDirective = initialText.startsWith('eslint')
  if (isEslintDirective) return undefined
  const [extraRun] = COMMENT_EXTRA_ASTERISK_OPENER.exec(raw) ?? []
  const isPlainOpener = COMMENT_PLAIN_OPENER.test(raw)
  const isUnknownOpener = !isPlainOpener && !isDefined(extraRun)
  if (isUnknownOpener) return undefined

  return {
    extraAsterisks: isDefined(extraRun),
    sliceIndex: extraRun?.length ?? PLAIN_OPENER_LENGTH,
  }
}

/**
 * Builds the fixed comment text: plain openers gain the second asterisk, extra-asterisk
 *  openers collapse to the two-asterisk shape.
 * @param raw Raw comment text from opener through closing marker.
 * @param extraAsterisks Whether the opener carries three-plus asterisks.
 * @returns Comment text with the JSDoc-shaped opener.
 */
const badBlockFixText = (raw: string, extraAsterisks: boolean): string => {
  if (extraAsterisks) return raw.replace(COMMENT_EXTRA_ASTERISK_OPENER, '/**')

  return raw.replace('/*', '/**')
}

/**
 * Bad-block check (`jsdoc/no-bad-blocks` port): the reportable-tag scan over the normalized
 *  parse, with the directive exemptions the vendor applies.
 * @param params Check inputs of the comment under inspection.
 * @param params.comment Comment node that anchors the finding in source.
 * @param params.context Rule context that reports findings and reads source text.
 * @param params.raw Raw comment text from opener through closing marker.
 */
export const checkBadBlocks = (params: Omit<FormCheckParams, 'block' | 'indent'>): void => {
  const {
    comment,
    context,
    raw,
  } = params
  const opener = badBlockOpenerState(raw)
  if (!isDefined(opener)) return
  const normalized = `${raw.slice(0, PLAIN_OPENER_LENGTH)}*${raw.slice(opener.sliceIndex)}`
  const [block] = parse(normalized)
  const tags = block?.tags ?? []
  const hasIgnoredTag = tags.some(({ tag }) => {
    return BAD_BLOCK_IGNORED_TAGS.includes(tag)
  })
  const isReportable = isGreaterThan(tags.length, 0) && !hasIgnoredTag
  if (!isReportable) return
  context.report({
    fix: (fixer) => {
      return fixer.replaceTextRange(comment.range, badBlockFixText(raw, opener.extraAsterisks))
    },
    messageId: 'badBlock',
    node: comment,
  })
}
