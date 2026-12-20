/**
 * Detects and places test files for the test contract: the unit is the file - `.test.`
 *  basename (a `*.spec.*` file stays outside the vitest include and would be an invisible test
 *  for the gate), the sibling `__tests__/` directory and the authorized standalone dirs
 *  (e.g. a disk-heavy integration suite). Gate for `test-colocation` and
 *  `no-skipped-tests`.
 * @file test-file.ts
 */

import { globToRegExp } from '../glob-to-regexp.js'

import {
  SPEC_FILE_RE,
  TEST_FILE_RE,
} from './test-file-constants.js'

/**
 * Checks whether the basename declares a canonical test file.
 * @param filename Path tested against the canonical `.test.` suffix pattern.
 * @returns `true` when the file ends with the test suffix.
 */
export const isTestFile = (filename: string): boolean => TEST_FILE_RE.test(filename)

/**
 * Checks whether the file lives in the test scope, by suffix or directory.
 * @param filename Path tested against the test suffix, spec suffix and test dirs.
 * @returns `true` for `.test.`/`.spec.` files and `__tests__/` or `tests/`
 *  paths.
 */
export const isTestScopedFile = (filename: string): boolean => (
  isTestFile(filename)
  || SPEC_FILE_RE.test(filename)
  || filename.includes('/__tests__/')
  || filename.includes('/tests/')
)

/**
 * Classifies the file placement and returns the contract message id.
 * @param filename Path checked for the spec suffix, colocation and standalone
 *  dirs.
 * @param standalone Authorized glob patterns whose directories may hold tests.
 * @returns `null` when placed correctly, otherwise `suffix` or `colocate`.
 */
export const colocationFinding = (
  filename: string,
  standalone: readonly string[],
): 'colocate' | 'suffix' | null => {
  const isSpec = SPEC_FILE_RE.test(filename)
  const isTest = isTestFile(filename)
  const isCandidate = isSpec || isTest
  if (!isCandidate) return null
  if (isSpec) return 'suffix'
  const colocated = filename.includes('/__tests__/')
  const allowed = standalone.some((pattern) => globToRegExp(pattern).test(filename))
  const isPlaced = colocated || allowed
  if (isPlaced) return null

  return 'colocate'
}
