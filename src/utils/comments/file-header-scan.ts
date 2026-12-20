/**
 * Scan of the file-header family (`file-header`): walks the top-of-file
 *  comment run, skips the tooling payload (shebang and directives) and
 *  names the candidate docblock the cascade checks.
 * @file file-header-scan.ts
 */

import type { Rule } from 'eslint'

import { isUndefined } from '../predicates.js'

import { isDirectiveComment } from './directives.js'
import { fileTagSubjectOf } from './file-header-checks.js'
import {
  basenameOf,
  getsToolingOffset,
  isBeyondHeader,
  shebangOffsetOf,
} from './file-header-offset.js'
import type {
  CandidateScan,
  FileHeaderComment,
  FileHeaderState,
} from './file-header-types.js'

/**
 * Verdict of the blank separation: the line inside the header (the
 *  star-slash tail) and the line that follows it must stay blank — any
 *  content glued to the header end or written right below it breaks the
 *  contract.
 * @param text Full source text of the file.
 * @param commentEnd End offset of the header comment.
 * @returns True when the separation is missing.
 */
const separationMissingOf = (text: string, commentEnd: number): boolean => {
  const rest = text.slice(commentEnd)

  /** Line split budget: the comment tail line plus the line that follows it. */
  const SPLIT_LIMIT = 2
  const [tail, nextLine] = rest.split('\n', SPLIT_LIMIT).map((line) => line.trim())

  return `${tail ?? ''}${nextLine ?? ''}` !== ''
}

/**
 * Checks whether one comment is tooling payload instead of the header:
 *  shebang entries (defensive, some parsers list it) and the directive
 *  comments (`v8`, `eslint` and the test environments) stay untouched.
 * @param comment Comment token at the top of the file.
 * @returns True when the comment configures a tool and must be skipped.
 */
const isToolingComment = (comment: FileHeaderComment | undefined): boolean => {
  const isMissing = isUndefined(comment)
  if (isMissing) return false
  const { type } = comment as { type: string }

  return type === 'Shebang' || comment.value.startsWith('#!') || isDirectiveComment(comment.value)
}

/**
 * Checks whether one comment matches the header candidate: any comment the
 *  tooling skip does not claim.
 * @param comment Comment token at the top of the file.
 * @returns True when the comment is the header candidate.
 */
const isCandidateComment = (comment: FileHeaderComment): boolean => {
  const isTooling = isToolingComment(comment)

  return !isTooling
}

/**
 * Walks the comment run the header owns: every tooling comment advances
 *  the insertion offset, the first candidate stops the scan and the
 *  comments after the first code node stay out of it.
 * @param text Full source text of the scanned file.
 * @param comments Every comment token in scan order.
 * @param firstCodeOffset Start offset of the first content node.
 * @returns Candidate comment named and the insertion offset the fixes use.
 */
const scanCandidate = (
  text: string,
  comments: FileHeaderComment[],
  firstCodeOffset: number,
): CandidateScan => {
  let scan: CandidateScan = { candidate: null, headerOffset: 0 }

  for (const comment of comments) {
    if (isBeyondHeader(comment, firstCodeOffset)) break
    const isCandidate = isCandidateComment(comment)
    if (!isCandidate) {
      scan = { ...scan, headerOffset: getsToolingOffset(text, comment) }
      continue
    }

    return { ...scan, candidate: comment }
  }

  return scan
}

/**
 * Locates the header facts inside the file: the comment run before the
 *  first content token, the directives it skips and the blank-separation
 *  verdict one docblock candidate carries. The role archive (consumer
 *  option) joins in the state assembly (`file-header-state.ts`).
 * @param context Rule context supplying the source and the filename.
 * @returns Facts of one file header scan, without the resolved role archive.
 */
const factsOf = (context: Rule.RuleContext): Omit<FileHeaderState, 'roleArchive'> => {
  const { sourceCode } = context
  const { text } = sourceCode
  const basename = basenameOf(context.filename)
  const { ast } = sourceCode
  const { body } = ast
  const [firstBody] = body
  const firstCodeOffset = firstBody?.range?.[0] ?? text.length
  const { candidate, headerOffset } = scanCandidate(
    text,
    sourceCode.getAllComments(),
    firstCodeOffset,
  )
  const commentEnd = candidate?.range?.[1] ?? -1
  const separationMissing = separationMissingOf(text, commentEnd)
  const isUnattempted = headerOffset === 0

  return {
    basename,
    candidate,
    duplicateHeader: (
      sourceCode.getAllComments().find((comment) => (
        comment !== candidate && comment.type === 'Block' && fileTagSubjectOf(comment) === basename
      )) ?? null
    ),
    filename: context.filename,
    headerOffset: isUnattempted ? shebangOffsetOf(text) : headerOffset,
    separationMissing,
  }
}

export { factsOf, separationMissingOf }
