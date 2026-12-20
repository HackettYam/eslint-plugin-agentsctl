/**
 * Checks and shapes of the file-header family: the `@file` subject of the candidate comment,
 *  the blank-separation verdict after the header and the header text the fixes write (derived
 *  for the missing header, kept prose for the repaired tag). Checks stay structural — the JSDoc
 *  quality gates own the prose quality.
 * @file file-header-checks.ts
 */

import {
  isGreaterThan,
  isNull,
  isUndefined,
} from '../predicates.js'

import { SUMMARY_LINE_CEILING } from './file-header-constants.js'
import type { FileHeaderComment } from './file-header-types.js'
import { parseJsdoc } from './jsdoc-parse.js'

/**
 * Resolves the `@file` subject the header must name, or null when absent.
 * @param comment Header docblock of the file, or null when missing.
 * @returns Tag subject, or null when the docblock does not carry a `@file` tag.
 */
const fileTagSubjectOf = (comment: FileHeaderComment | null): string | null => {
  const isMissing = isNull(comment)
  if (isMissing) return null
  const isJsdoc = comment.type === 'Block' && comment.value.startsWith('*')
  if (!isJsdoc) return null
  const { tags } = parseJsdoc(comment.value)
  const [tag] = tags.filter((entry) => entry.name === 'file')

  return tag?.description.trim() ?? null
}

/**
 * Folds the next word into the accumulated chunks: the starter word opens
 *  the first chunk and every overflowing word opens a new fold.
 * @param acc Chunks folded so far.
 * @param word Candidate word of the sentence.
 * @returns Chunks extended with the word in its final place.
 */
const foldWord = (acc: string[], word: string): string[] => {
  const [current] = acc.slice(-1)
  const isStarter = isUndefined(current)
  const growsOver = isGreaterThan((current?.length ?? -1) + word.length + 1, SUMMARY_LINE_CEILING)
  const keepsWord = isStarter || !growsOver
  if (keepsWord) {
    const joined = (
      isStarter
        ? [word]
        : [...acc.slice(0, -1), `${current} ${word}`]
    )

    return joined
  }

  return [...acc, word]
}

/**
 * Wraps the summary sentence into docblock lines under the ceiling: the
 *  first line is the parent run and every fold is one continuation chunk.
 * @param summary Summary sentence of the suggestion.
 * @returns Raw summary chunks, first chunk first, without indentation.
 */
const summaryChunksOf = (summary: string): string[] => {
  const words = summary.split(' ')

  return words.reduce(foldWord, [])
}

/**
 * Builds the complete header docblock the fixes write: the parent line
 *  carries one space, folded continuations two and the `@file` tag closes
 *  the block. The block ends at the star-slash: the separation after it is
 *  owned by the `missingHeader` insertion (appended `'\n\n'`) and by the
 *  separation fixer, so the comment rebuild never duplicates it.
 * @param summary Summary sentence of the header prose.
 * @param basename Filename with extension the tag must name inside the summary.
 * @returns Header docblock text closing at the star-slash.
 */
const headerTextFrom = (summary: string, basename: string): string => {
  const [first, ...rest] = summaryChunksOf(summary)
  const lines = [first ?? '', ...rest.map((line) => ` ${line}`)]

  return `/**${lines.map((line) => `\n * ${line}`).join('')}\n * @file ${basename}\n */`
}

export {
  fileTagSubjectOf,
  headerTextFrom,
  summaryChunksOf,
}
