/**
 * Whole-file line census (the `max-file-lines` family): the meta of the budget — raw physical
 *  counts and file-name allowlist checks live in `utils/files/` (mandatory), the rule module
 *  only consumes them.
 * @file line-census.ts
 */

import type { Rule } from 'eslint'

import { DEFAULT_MAX_FILE_LINES } from './line-census-constants.js'
import type { MaxFileLinesOptions } from './max-file-lines-options.js'

/**
 * Counts the physical lines of the file text (`wc -l` equivalent:
 *  every line counts, the trailing newline adds none).
 * @param context The rule context whose full source code text is measured.
 * @returns The physical line count of the whole linted file.
 */
export function countSourceLines(context: Rule.RuleContext): number {
  const text = context.sourceCode.getText()
  const lines = (
    text.replaceAll('\r\n', '\n').replaceAll('\r', '\n')
      .split('\n')
  )
  const [last] = lines.slice(-1)
  const hasTrailingNewline = last === ''

  return hasTrailingNewline ? lines.length - 1 : lines.length
}

/**
 * Reports `true` when an allowed suffix matches the file name (an `allow`
 *  entry from the options is a suffix match, e.g. `AGENTS.md`).
 * @param filename The linted file path with the backslashes normalized.
 * @param options The parsed block options carrying the exempt suffixes.
 * @returns `true` when the file is exempt from the budget.
 */
export function isFileAllowed(
  filename: string,
  options: MaxFileLinesOptions,
): boolean {
  const { allow = [] } = options

  return allow.some((allowed) => filename.endsWith(allowed))
}

/**
 * Reads the budget options of one hosting block (defaults: 300 lines,
 *  no exemptions), shared by both engines.
 * @param context The rule context carrying the hosting block options.
 * @returns The parsed `{ allow, max }` options of the block.
 */
export function readMaxFileLinesOptions(context: Rule.RuleContext): Required<MaxFileLinesOptions> {
  const options = (context.options[0] ?? {}) as MaxFileLinesOptions

  return {
    allow: options.allow ?? [],
    max: options.max ?? DEFAULT_MAX_FILE_LINES,
  }
}
