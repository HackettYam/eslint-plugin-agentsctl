/**
 * Report builders of the file-header family: presence, docblock form, `@file <basename>` tag
 *  and the blank separation after the header. Each pass owns every fix through one report — the
 *  tag rebuild carries its built-in boundary insertion and the standalone separation fixer
 *  fires only when another fix did not touch the comment.
 * @file file-header-report.ts
 */

import type { Rule } from 'eslint'

import { isNull } from '../predicates.js'

import { fileTagSubjectOf, headerTextFrom } from './file-header-checks.js'
import { BLOCK_OPEN_LENGTH } from './file-header-constants.js'
import { fileHeaderSummary } from './file-header-shape.js'
import type { FileHeaderComment, FileHeaderState } from './file-header-types.js'
import { parseJsdoc } from './jsdoc-parse.js'

/**
 * Reports the missing header and inserts the derived docblock at the
 *  computed offset (after the shebang line and the leading directives).
 * @param context Rule context that receives the report.
 * @param state Facts of one file header scan.
 */
const reportMissingHeader = (context: Rule.RuleContext, state: FileHeaderState): void => {
  const derived = fileHeaderSummary(
    state.filename,
    state.basename,
    state.roleArchive,
  )
  context.report({
    data: { expected: state.basename },
    fix: (fixer) => [fixer.insertTextBeforeRange(
      [state.headerOffset, state.headerOffset],
      `${headerTextFrom(derived, state.basename)}\n\n`,
    )],
    loc: { column: 0, line: 1 },
    messageId: 'missingHeader',
  })
}

/**
 * Reports a header candidate that is not a docblock (`//` line comment or
 *  a plain `/*` block). BLOCK candidates fix the opening in place; LINE
 *  comments report without a fix — the author decides the rewrite.
 * @param context Rule context that receives the report.
 * @param state Facts of one file header scan.
 */
const reportNotDocblock = (context: Rule.RuleContext, state: FileHeaderState): void => {
  const { candidate } = state
  const isPresent = !isNull(candidate)
  if (!isPresent) return
  const isBlock = candidate.type === 'Block'
  const start = candidate.range?.[0] ?? -1

  /** Anchor at the inside edge of the block open (the `/**` length). */
  const anchorStart = start + BLOCK_OPEN_LENGTH
  const fixes = (
    isBlock
      ? (fixer: Rule.RuleFixer): Rule.Fix[] => [
        fixer.insertTextAfterRange([anchorStart, anchorStart], '*'),
      ]
      : undefined
  )
  context.report({
    data: { expected: state.basename },
    fix: fixes,
    loc: { column: 0, line: 1 },
    messageId: 'notDocblock',
  })
}

/**
 * Repairs the docblock header that IS a docblock but fails the naming
 *  contract: one tagged report owns the rebuild, the blank-separation
 *  state decides whether the rebuild carries the boundary insertion.
 * @param context Rule context that receives the report.
 * @param state Facts of one file header scan (separation verdict included).
 * @param comment Header docblock of the file.
 */
const reportFileTag = (
  context: Rule.RuleContext,
  state: FileHeaderState,
  comment: FileHeaderComment,
): void => {
  const { basename, separationMissing } = state
  const { summary } = parseJsdoc(comment.value)
  const subject = fileTagSubjectOf(comment)
  const commentStart = comment.range?.[0] ?? 0
  const commentEnd = comment.range?.[1] ?? 0
  const rebuild = (fixer: Rule.RuleFixer): Rule.Fix => {
    return fixer.replaceTextRange(
      [commentStart, commentEnd],
      headerTextFrom(summary, basename),
    )
  }
  const fixes = (fixer: Rule.RuleFixer): Rule.Fix[] => {
    const ownsSeparation = separationMissing

    return (
      ownsSeparation
        ? [rebuild(fixer), fixer.insertTextAfterRange([commentEnd, commentEnd], '\n')]
        : [rebuild(fixer)]
    )
  }
  const hasSubject = !isNull(subject)
  context.report({
    data: { expected: basename, subject: subject ?? '' },
    fix: fixes,
    loc: { column: 0, line: 1 },
    messageId: hasSubject ? 'wrongFileTag' : 'missingFileTag',
  })
}

/**
 * Reports the missing blank line after the header docblock: the content
 *  starts on the next line without separation. The boundary insert fires
 *  only when no other fix owns the comment this pass — the tag rebuild
 *  carries the separation itself on its own pass.
 * @param context Rule context that receives the report.
 * @param state Facts of one file header scan (the candidate supplies the end offset).
 * @param withFix False when another fix rebuilt the comment this pass.
 */
const reportSeparation = (
  context: Rule.RuleContext,
  state: FileHeaderState,
  withFix: boolean,
): void => {
  const { candidate } = state
  const isPresent = !isNull(candidate)
  if (!isPresent) return
  const commentEnd = candidate.range?.[1] ?? -1
  const fixes = (fixer: Rule.RuleFixer): Rule.Fix => (
    fixer.insertTextAfterRange([commentEnd, commentEnd], '\n')
  )
  context.report({
    fix: withFix ? fixes : undefined,
    loc: { column: 0, line: 1 },
    messageId: 'missingSeparation',
  })
}

/**
 * Reports a stacked docblock claiming the `@file` tag of the file: the
 *  header stays unique, so the stacked block merges into the opening
 *  header or drops the tag. Report-only — merging prose stays the author
 *  decision and the other passes own the header fixes.
 * @param context Rule context that receives the report.
 * @param state Facts of one file header scan.
 */
const reportDuplicateHeader = (context: Rule.RuleContext, state: FileHeaderState): void => {
  const { duplicateHeader } = state
  const isAbsent = isNull(duplicateHeader)
  if (isAbsent) return
  const start = duplicateHeader.range?.[0] ?? -1
  context.report({
    data: { expected: state.basename },
    loc: {
      end: context.sourceCode.getLocFromIndex(start),
      start: context.sourceCode.getLocFromIndex(start),
    },
    messageId: 'duplicateHeader',
  })
}

export {
  reportDuplicateHeader,
  reportFileTag,
  reportMissingHeader,
  reportNotDocblock,
  reportSeparation,
}
