/**
 * Dispatch of `agentsctl/jsdoc-form`: one pass over a block comment parses it once and runs
 *  the seven structural checks — the JSDoc-shaped comments feed the six interior checks, and
 *  every other block comment feeds the bad-block check with the raw text.
 * @file jsdoc-form-run.ts
 */

import type { Rule } from 'eslint'

import { isDefined, isEquals } from '../predicates.js'

import {
  COMMENT_EXTRA_ASTERISK_OPENER,
} from './jsdoc-form-bad-block-constants.js'
import { checkBadBlocks } from './jsdoc-form-bad-blocks.js'
import {
  checkBlankBlockDescriptions,
  checkBlankBlocks,
  checkMultiAsterisks,
} from './jsdoc-form-blocks.js'
import {
  WHITESPACE_LINE,
} from './jsdoc-form-constants.js'
import { asFormComment, parseJsdocForm } from './jsdoc-form-parse.js'
import { checkAlignment, checkAsteriskPrefix } from './jsdoc-form-shape.js'
import { checkTagLines } from './jsdoc-form-tag-lines.js'
import type {
  FormCheckParams,
  FormComment,
} from './jsdoc-form-types.js'

/**
 * Runs the six interior checks over one parsed JSDoc-shaped comment.
 * @param checks Check bundle the interior checks consume.
 */
const runInteriorChecks = (checks: FormCheckParams): void => {
  checkAlignment(checks)
  checkAsteriskPrefix(checks)
  checkBlankBlocks(checks)
  checkBlankBlockDescriptions(checks)
  checkMultiAsterisks(checks)
  checkTagLines(checks)
}

/**
 * Builds the shared check bundle of one JSDoc-shaped comment: the single parse, the opener
 *  indent and the raw text.
 * @param comment Comment node that anchors the findings in source.
 * @param context Rule context that reports findings and reads source text.
 * @returns Check bundle, or `undefined` when the comment parse yields nothing.
 */
const formCheckParams = (
  comment: FormComment,
  context: Rule.RuleContext,
): FormCheckParams | undefined => {
  const raw = context.sourceCode.getText(comment)
  const block = parseJsdocForm(raw)
  if (!isDefined(block)) return undefined
  const openerLine = context.sourceCode.lines[comment.loc.start.line - 1] ?? ''
  const prefix = openerLine.slice(0, comment.loc.start.column)
  const isWhitespacePrefix = WHITESPACE_LINE.test(prefix)

  return {
    block,
    comment,
    context,
    indent: isWhitespacePrefix ? prefix : '',
    raw,
  }
}

/**
 * Runs the form checks over one block comment: the jsdoc dispatch splits the bad-block check
 *  (any other opener) from the interior checks (the two-asterisk shape).
 * @param comment Comment node that anchors the findings in source.
 * @param context Rule context that reports findings and reads source text.
 */
export const runFormChecks = (comment: FormComment, context: Rule.RuleContext): void => {
  const raw = context.sourceCode.getText(comment)
  const isJsdocShape = raw.startsWith('/**') && !COMMENT_EXTRA_ASTERISK_OPENER.test(raw)
  if (!isJsdocShape) {
    checkBadBlocks({
      comment,
      context,
      raw,
    })

    return
  }
  const checks = formCheckParams(comment, context)
  if (!isDefined(checks)) return
  runInteriorChecks(checks)
}

/**
 * Runs the form checks over every block comment of the file in source order: line comments
 *  stay out (the form contract is docblock-only) and the dispatch splits the rest.
 * @param context Rule context that reports the findings and reads source text.
 */
export const runFormComments = (context: Rule.RuleContext): void => {
  for (const comment of context.sourceCode.getAllComments()) {
    const isBlockComment = isEquals(comment.type, 'Block')
    if (!isBlockComment) continue
    runFormChecks(asFormComment(comment), context)
  }
}
