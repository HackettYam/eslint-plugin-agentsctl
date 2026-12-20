/**
 * Type shapes of the docblock wrap run partition: one wrap run and the mutable partition
 *  state the partition walker threads through the value lines.
 * @file docblock-runs-types.ts
 */

/**
 * Shape of one wrap run inside a docblock: the lines from `start`
 *  through `end` form a paragraph whose parent content column is
 *  `firstColumn`.
 */
export type DocblockRun = {
  end: number,
  firstColumn: number,
  start: number,
}

/** Mutable partition state: the runs collected and the run being built. */
export type PartitionState = {
  run: DocblockRun | undefined,
  runs: DocblockRun[],
}
