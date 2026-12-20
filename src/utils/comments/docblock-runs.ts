/**
 * Run partition of the docblock wrap family: one run is a paragraph of consecutive content
 *  lines whose parent line opens it — prose or a `@tag` — and blank lines (or the comment end)
 *  close it, so every tag paragraph gets its own parent and every continuation indents beneath
 *  the parent content column.
 * @file docblock-runs.ts
 */

import { isUndefined } from '../predicates.js'

import type { DocblockRun, PartitionState } from './docblock-runs-types.js'
import { contentColumn } from './docblock-scan.js'

/**
 * Pushes one open run onto the partitions and returns it as the live
 *  state run.
 * @param runs The runs collected so far.
 * @param column Content column of the opening line.
 * @param index Zero-based index of the opening line.
 * @returns The opened run with its parent column and opening index.
 */
function openRun(
  runs: DocblockRun[],
  column: number,
  index: number,
): DocblockRun {
  const opened: DocblockRun = {
    end: index,
    firstColumn: column,
    start: index,
  }
  runs.push(opened)

  return opened
}

/**
 * Applies one value line to the partition state: a blank closes the
 *  open run, a `@tag` line (or a line without a parent) opens a fresh
 *  one and a continuation extends the open run to its own index.
 * @param state The partition state (runs plus the current run).
 * @param index Zero-based index of the value line.
 * @param line Raw docblock value line.
 */
function partitionStep(
  state: PartitionState,
  index: number,
  line: string,
): void {
  const column = contentColumn(line)
  const text = line.slice(column)
  const isBlank = text === ''

  if (isBlank) {
    state.run = undefined

    return
  }

  const { run } = state
  const isFreshParent = text.startsWith('@') || isUndefined(run)
  if (isFreshParent) {
    state.run = openRun(
      state.runs,
      column,
      index,
    )

    return
  }

  run.end = index
}

/**
 * Partitions the docblock value into wrap runs: consecutive content
 *  lines with a blank separator (or the comment ends) as run boundary.
 *  A line whose content starts with `@` opens a new run, so every tag
 *  paragraph gets its own parent line.
 * @param lines Docblock value lines (comment value split on newlines).
 * @returns The runs in source order, each naming its line span.
 */
function wrapRunsOf(lines: string[]): DocblockRun[] {
  const runs: DocblockRun[] = []
  const state: PartitionState = { run: undefined, runs }

  for (const [index, line] of lines.entries()) {
    partitionStep(
      state,
      index,
      line,
    )
  }

  return runs
}

export { wrapRunsOf }
