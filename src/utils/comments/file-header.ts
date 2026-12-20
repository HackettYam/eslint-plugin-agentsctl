/**
 * Entry of the docblock file-header family (`file-header`): builds the
 *  state and runs the check cascade — presence, docblock form, `@file` tag, unique-header claim
 *  and blank separation. One pass owns every fix through a single report: the tag rebuild
 *  carries its built-in separation and the standalone separation fixer only fires when no other
 *  fix touched the comment.
 * @file file-header.ts
 */

import type { Rule } from 'eslint'

import { isNull } from '../predicates.js'

import { fileTagSubjectOf } from './file-header-checks.js'
import {
  reportDuplicateHeader,
  reportFileTag,
  reportMissingHeader,
  reportNotDocblock,
  reportSeparation,
} from './file-header-report.js'
import { stateOf } from './file-header-state.js'
import type { FileHeaderComment, FileHeaderState } from './file-header-types.js'

/**
 * Reports the separation fix the named pass owns: the comment stays
 *  unnamed untouched and the boundary insert repairs the blank line.
 * @param context Rule context that receives the reports.
 * @param state Facts of one file header scan.
 */
const repairNamed = (context: Rule.RuleContext, state: FileHeaderState): void => {
  const { separationMissing } = state
  if (separationMissing) {
    reportSeparation(
      context,
      state,
      true,
    )
  }
}

/**
 * Repairs the unnamed docblock: the whole-comment rebuild with its built
 *  separation and the separation diagnostic riding along message-only.
 * @param context Rule context that receives the reports.
 * @param state Facts of one file header scan.
 * @param comment Header docblock of the file.
 */
const repairUnnamed = (
  context: Rule.RuleContext,
  state: FileHeaderState,
  comment: FileHeaderComment,
): void => {
  const { separationMissing } = state
  reportFileTag(
    context,
    state,
    comment,
  )
  if (separationMissing) {
    reportSeparation(
      context,
      state,
      false,
    )
  }
}

/**
 * Runs the docblock-step cascade: the plain-comment form reports its
 *  opening, the tag verdict routes the named and unnamed repairs and the
 *  separation fires last.
 * @param context Rule context that receives the reports.
 * @param state Facts of one file header scan.
 * @param comment Named docblock candidate of the file.
 */
const cascadeDocblock = (
  context: Rule.RuleContext,
  state: FileHeaderState,
  comment: FileHeaderComment,
): void => {
  const subject = fileTagSubjectOf(comment)
  const isNamed = subject === state.basename
  const isPlainForm = comment.type !== 'Block' || !comment.value.startsWith('*')
  if (isPlainForm) {
    reportNotDocblock(context, state)

    return
  }
  if (isNamed) {
    repairNamed(context, state)

    return
  }

  repairUnnamed(
    context,
    state,
    comment,
  )
}

/**
 * Runs the file-header cascade for one program: files exempt through the
 *  option globs return early, the absent header inserts its derived
 *  scaffold and the docblock steps run once per pass.
 * @param context ESLint rule context of the current program.
 */
export const checkFileHeader = (context: Rule.RuleContext): void => {
  const state = stateOf(context)
  const isExempt = isNull(state)
  if (isExempt) return

  const { candidate } = state
  const isAbsent = isNull(candidate)
  if (isAbsent) {
    reportMissingHeader(context, state)
  } else {
    cascadeDocblock(
      context,
      state,
      candidate,
    )
  }
  reportDuplicateHeader(context, state)
}
