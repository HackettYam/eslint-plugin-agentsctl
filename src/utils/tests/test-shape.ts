/**
 * Describes the test contract shapes: colocation options (authorized standalone dirs - e.g.
 *  a disk-heavy integration suite) and the member chain
 *  shape used by the skip ban.
 * @file test-shape.ts
 */

/** Describes the options of `test-colocation`. */
export type TestColocationOptions = {
  /** Repo-style posix globs of standalone directories authorized to hold tests. */
  standalone?: string[],
}

/**
 * Describes the member chain shape (`it.skip.each` yields base `it` and props
 *  `[skip, each]`); `base: null` when the base is not an identifier.
 */
export type ChainShape = { base: string | null, props: string[] }
