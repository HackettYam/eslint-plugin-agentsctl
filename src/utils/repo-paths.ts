/**
 * Provides the canonical repo paths shared by the local plugin utils: the repo root (resolved
 *  from THIS module, so `utils/**` subdirectories import the constant at their own depth),
 *  posix normalization, and ignored-file matching (patterns compiled against the path RELATIVE
 *  to the repo).
 * @file repo-paths.ts
 */

import fs from 'node:fs'
import path from 'node:path'

import { isNotEquals } from './predicates.js'

/**
 * Locates the REPO root of the CONSUMING project: the nearest ancestor of this
 *  module directory that holds the workspace marker (`pnpm-workspace.yaml`).
 *  Upward walking keeps the resolution stable under the workspace layout; a
 *  standalone install root derives from the link layout in a later phase (the
 *  `REPO_ROOT` becomes an injected setting of the rule contexts).
 * @returns The absolute repo root directory path.
 */
const findRepoRoot = (): string => {
  const moduleDir = path.resolve(import.meta.dirname)
  let current = moduleDir
  let stillClimbing = isNotEquals(path.dirname(current), current)

  while (stillClimbing) {
    if (fs.existsSync(path.join(current, 'pnpm-workspace.yaml'))) {
      return current
    }

    current = path.dirname(current)
    stillClimbing = isNotEquals(path.dirname(current), current)
  }

  /* Outside a workspace layout (standalone install plug-in stage). */

  return path.resolve(moduleDir, '../../../..')
}

/** Points at the repo root of the consuming project, resolved once at import. */
export const REPO_ROOT = findRepoRoot()

/**
 * Converts a native path into posix form by replacing every backslash.
 * @param value Path string that may contain Windows separators to normalize.
 * @returns The same path with all backslashes replaced by forward slashes.
 */
export const posixOf = (value: string): string => value.replaceAll('\\', '/')

/**
 * Checks whether a file matches any compiled pattern against its repo-relative
 *  path (shared with `no-raw-predicates`).
 * @param filename Absolute file path converted to a repo-relative posix path
 *  first.
 * @param patterns Compiled regular expressions matched against the relative path.
 * @returns `true` when at least one pattern matches the relative path.
 */
export const isIgnoredFile = (filename: string, patterns: readonly RegExp[]): boolean => {
  const relative = path.relative(REPO_ROOT, filename).replaceAll('\\', '/')

  return patterns.some((pattern) => pattern.test(relative))
}
