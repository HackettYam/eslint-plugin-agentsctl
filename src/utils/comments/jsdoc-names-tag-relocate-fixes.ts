/**
 * Relocation fixes of the property relocation fixer of the tag-name check of
 *  `agentsctl/jsdoc-names`, ported from the `eslint-plugin-jsdoc` `check-tag-names` rule:
 *  the comment rebuild over the moved tag lines and the per-property insertions.
 * @file jsdoc-names-tag-relocate-fixes.ts
 */

import type { Rule } from 'eslint'

import { removeCommentFix } from './jsdoc-model-fix-remove.js'
import { commentHasText } from './jsdoc-names-tag-relocate-read.js'
import type {
  PropertyTagMove,
  RelocationFixInput,
} from './jsdoc-names-tag-relocate-types.js'

/**
 * Collects the block line numbers the moves drop (the vendor remove offsets: each tag's
 *  first line plus its continuations).
 * @param moves Description moves of the relocation.
 * @returns Block line numbers the rebuild drops.
 */
const collectRemoveOffsets = (moves: PropertyTagMove[]): Set<number> => {
  const removeOffsets = new Set<number>()
  for (const { tag: { source: tagSource } } of moves) {
    removeOffsets.add(tagSource.at(0)?.number ?? 0)
    for (const line of tagSource.slice(1)) {
      if (line.tokens.tag || line.tokens.end) {
        break
      }

      removeOffsets.add(line.number)
    }
  }

  return removeOffsets
}

/**
 * Restores the comment opener and closer on the kept lines (the vendor rebuild tail: the
 *  opener line is prepended when the moves removed it and the closer appended likewise).
 * @param kept Comment lines that survive the strip.
 * @param indent Indentation of the comment block.
 * @returns The rebuilt comment lines.
 */
const restoreCommentDelimiters = (kept: string[], indent: string): string[] => {
  const lacksOpener = !kept.some((line) => {
    return line.includes('/**')
  })
  const withoutOpener = (
    lacksOpener
      ? [
        `${indent}/**`,
        ...kept,
      ]
      : kept
  )
  const closer = withoutOpener.at(-1)
  const lacksCloser = !closer?.includes('*/')

  return (
    lacksCloser
      ? [
        ...withoutOpener,
        `${indent} */`,
      ]
      : withoutOpener
  )
}

/**
 * Builds the comment replacement of the relocation (the vendor rebuild branch: the kept
 *  comment lines get opener/closer restoration when the moves removed them, and the comment
 *  is dropped when nothing remains).
 * @param input Relocation fix input bundle.
 * @param lineBreak Line break style of the source text.
 * @param commentLines Comment text lines of the entry.
 * @returns The comment replacement fix, or `null` when the comment is dropped.
 */
const rebuildCommentFix = (
  input: RelocationFixInput,
  lineBreak: string,
  commentLines: string[],
): Rule.Fix | null => {
  const {
    entry,
    fixer,
    moves,
  } = input
  const removeOffsets = collectRemoveOffsets(moves)
  const kept = commentLines.filter((_line, idx) => {
    return !removeOffsets.has(idx)
  })
  if (!commentHasText(kept.join('\n'))) {
    return null
  }

  const indent = (/^[ \t]*/u).exec(commentLines.at(0) ?? '')?.[0] ?? ''
  const nextLines = restoreCommentDelimiters(kept, indent)

  return fixer.replaceTextRange(entry.comment.range, nextLines.join(lineBreak))
}

/**
 * Builds the per-property insertions of the relocation (the vendor insertion branch: each
 *  description becomes a fresh JSDoc block before its property).
 * @param input Relocation fix input bundle.
 * @param lineBreak Line break style of the source text.
 * @returns The insertion fixes in move order.
 */
const insertionFixes = (input: RelocationFixInput, lineBreak: string): Rule.Fix[] => {
  const {
    fixer,
    moves,
    sourceCode,
  } = input

  return moves.map((move) => {
    const propLine = sourceCode.lines.at((move.prop.loc?.start.line ?? 1) - 1) ?? ''
    const indent = (/^[ \t]*/u).exec(propLine)?.[0] ?? ''
    const descriptionLines = move.description.split('\n')
    const insertion = `/**${lineBreak}${descriptionLines.map((line) => {
      return `${indent} *${line ? ` ${line}` : ''}`
    }).join(lineBreak)}${lineBreak}${indent} */${lineBreak}${indent}`

    return fixer.insertTextBefore(move.prop, insertion)
  })
}

/**
 * Builds the fix(es) of the relocation (the vendor fixes array: the comment replacement or
 *  its removal, plus the per-property insertions).
 * @param input Relocation fix input bundle.
 * @returns The fix(es) of the relocation.
 */
export const relocationFixes = (input: RelocationFixInput): Rule.Fix | Rule.Fix[] => {
  const {
    entry,
    fixer,
    sourceCode,
  } = input
  const lineBreak = sourceCode.text.includes('\r\n') ? '\r\n' : '\n'
  const commentLines = sourceCode.text.slice(
    entry.comment.range[0],
    entry.comment.range[1],
  ).split(/\r?\n/u)
  const commentFix = rebuildCommentFix(
    input,
    lineBreak,
    commentLines,
  )
  const insertions = insertionFixes(input, lineBreak)

  return [
    ...(commentFix ? [commentFix] : [removeCommentFix(entry, fixer)]),
    ...insertions,
  ]
}
