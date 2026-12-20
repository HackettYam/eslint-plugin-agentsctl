/**
 * Schema options of `max-file-lines` (the whole-file budget family: the line counter lives in
 *  the rule itself — it counts text lines, no AST helper needed). One options object per
 *  hosting block: the block pins the per-dialect budget and may exempt files by name suffix.
 * @file max-file-lines-options.ts
 */

export type MaxFileLinesOptions = {
  /**
   * File-name suffixes exempt from the cap (e.g. `AGENTS.md`, the agent
   *  context hub that must not be fragmented).
   */
  allow?: string[],

  /** Physical line budget of the whole file (default 300). */
  max?: number,
}
