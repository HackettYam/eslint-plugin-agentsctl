/**
 * Check footer placement and blank-line gaps between consecutive exports for the
 *  `exports-footer` rule.
 * @file exports-footer-checks.ts
 */

import type { Rule } from 'eslint'

import { asReportNode } from '../components/node.js'
import {
  asArray,
  isLessThan,
  isUndefined,
} from '../predicates.js'

import type { ProgramStatementNode } from './blank-export-types.js'
import {
  endLineOf,
  startLineOf,
} from './blank-export.js'
import {
  isDefinitionExport,
  isModuleEdge,
  isReexport,
} from './exports-footer-classify.js'
import type { FooterState } from './exports-footer-types.js'

/**
 * Report a logic or declaration statement that appears after the footer definition block started.
 * @param context Rule context that receives the `position` report on the offending statement.
 * @param statement Statement visited by the `Program` walk; it is reported only when logic follows
 *  a definition export.
 * @param isAfterFooter Flag computed by the walk: true when a non-definition, non-edge statement
 *  follows the first definition export.
 */
const checkPosition = (
  context: Rule.RuleContext,
  statement: Rule.Node,
  isAfterFooter: boolean,
): void => {
  if (!isAfterFooter) return
  context.report({ messageId: 'position', node: statement })
}

/**
 * Measure the blank-line gap before an export and insert a newline when the pair is too tight.
 * @param context Rule context used to read leading comments and emit the fixable `blankLine`
 *  report.
 * @param statement Current export statement; its leading comments, not the node itself, anchor the
 *  measured gap.
 * @param previousExport Previously seen export; `undefined` for the first export, which has no pair
 *  to measure.
 */
const checkExportGap = (
  context: Rule.RuleContext,
  statement: Rule.Node,
  previousExport: ProgramStatementNode | undefined,
): void => {
  const isFirstExport = isUndefined(previousExport)
  if (isFirstExport) return

  /** Blank lines the gap between consecutive exports must hold (the footer spacing contract). */
  const MIN_EXPORT_GAP = 2
  const leading = context.sourceCode.getCommentsBefore(statement)
  const firstLeadingLine = (
    leading[0]?.loc?.start.line ?? startLineOf(statement)
  )
  const gapLines = firstLeadingLine - endLineOf(previousExport)
  const isMissingBlankLine = isLessThan(gapLines, MIN_EXPORT_GAP)
  if (!isMissingBlankLine) return
  context.report({
    fix: (fixer) => {
      const target = leading[0] ?? statement

      return fixer.insertTextBefore(target, '\n')
    },
    messageId: 'blankLine',
    node: statement,
  })
}

/**
 * Check one `Program` statement for footer position and export spacing, then advance the walk
 *  state.
 * @param context Rule context passed through to the position and gap checks.
 * @param statement Statement currently visited; its classification as definition, re-export or
 *  logic drives both checks.
 * @param state Mutable footer state carrying the previous export and the definition flag across
 *  statements.
 */
export const checkStatement = (
  context: Rule.RuleContext,
  statement: Rule.Node,
  state: FooterState,
): void => {
  const isDefinition = isDefinitionExport(statement)
  const isExport = isDefinition || isReexport(statement)
  const isAfterFooter = (
    !isDefinition && !isModuleEdge(statement) && state.seenDefinition
  )
  checkPosition(
    context,
    statement,
    isAfterFooter,
  )
  checkExportGap(
    context,
    statement,
    isExport ? state.lastExport : undefined,
  )
  if (isDefinition) state.seenDefinition = true
  if (isExport) state.lastExport = statement
}

/**
 * Walks the program body in source order: the fresh footer state starts empty and each
 *  statement advances it through the per-statement checks.
 * @param context Rule context forwarded to the per-statement checks.
 * @param body Program body statements the rule visitor hands over.
 */
export const checkProgramExports = (
  context: Rule.RuleContext,
  body: unknown,
): void => {
  const state: FooterState = {
    lastExport: undefined,
    seenDefinition: false,
  }
  for (const statement of asArray(body)) {
    checkStatement(
      context,
      asReportNode(statement),
      state,
    )
  }
}
