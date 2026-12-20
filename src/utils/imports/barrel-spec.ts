/**
 * Computes the barrel import specifier for one file: the entry the consumer declares
 *  (`predicateBarrel.entry`), in the `index.js` NodeNext form or the directory form for the
 *  files the consumer marks (`predicateBarrel.directoryFormPatterns`, matched against the
 *  repo-relative path like the other file-scoped options).
 * @file barrel-spec.ts
 */

import path from 'node:path'

import { globToRegExp } from '../glob-to-regexp.js'
import {
  isIgnoredFile,
  posixOf,
  REPO_ROOT,
} from '../repo-paths.js'

/** Barrel location the consumer declares for the predicate helpers of the project. */
type PredicateBarrel = {
  /** Files that import the barrel in directory form (bundler graphs). */
  directoryFormPatterns?: readonly string[],

  /** Repo-relative path of the barrel entry module (`index.js` form). */
  entry: string,
}

/**
 * Computes the relative barrel specifier of the predicate helpers entry for one file.
 * @param filename Absolute path of the file that will import the barrel.
 * @param barrel Barrel location the consumer declared.
 * @returns Directory-form specifier for the marked files, `index.js` form otherwise.
 */
const utilsSpecifierFor = (filename: string, barrel: PredicateBarrel): string => {
  const entry = path.join(REPO_ROOT, posixOf(barrel.entry))
  const rel = posixOf(path.relative(path.dirname(posixOf(filename)), entry))
  const marked = (barrel.directoryFormPatterns ?? []).some((pattern) => isIgnoredFile(
    filename,
    [globToRegExp(pattern)],
  ))
  if (marked) {
    const dir = rel.replace(/\/index\.js$/, '')

    return dir.startsWith('.') ? dir : `./${dir}`
  }

  return rel.startsWith('.') ? rel : `./${rel}`
}

export { utilsSpecifierFor }

export type { PredicateBarrel }
