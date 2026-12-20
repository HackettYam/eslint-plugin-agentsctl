/**
 * Constants of the test-file placement family: the canonical suffix and the foreign spec
 *  suffix a test candidate is matched against.
 * @file test-file-constants.ts
 */

/** Matches the canonical test suffix: `<subject>.test.<ext>`. */
export const TEST_FILE_RE = /\.test\.[cm]?[jt]sx?$/

/** Flags a test candidate that uses a foreign suffix (`*.spec.*`). */
export const SPEC_FILE_RE = /\.spec\.[cm]?[jt]sx?$/
