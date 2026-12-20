/**
 * State of one file-header scan (`file-header`): options resolved from the
 *  context, the ignoral verdict and the build of the top-of-file facts.
 *  A family in the house style: the rule module only composes the state
 *  with the report builders.
 * @file file-header-state.ts
 */

import type { Rule } from 'eslint'

import { globToRegExp } from '../glob-to-regexp.js'
import { isIgnoredFile } from '../repo-paths.js'

import {
  archiveOf,
} from './file-header-roles.js'
import { factsOf } from './file-header-scan.js'
import type {
  FileHeaderOptions,
  FileHeaderState,
  ResolvedFileHeaderOptions,
} from './file-header-types.js'

/**
 * Compiles the option surface of the rule into the repo-relative matchers.
 * @param options Options as the ESLint configuration provides them.
 * @returns Options resolved against the shared globs.
 */
const resolveOptions = (options: FileHeaderOptions): ResolvedFileHeaderOptions => (
  {
    ignorePatterns: (options.ignoreFilePatterns ?? []).map(globToRegExp),
    roleArchive: archiveOf(options.roleKeywords, options.fallbackRole),
  }
)

/**
 * Builds the rule state from the current context; files exempt through the
 *  option globs return `null` and the rule stays silent for them.
 * @param context ESLint rule context with options, filename and source.
 * @returns Header state for the scan, or `null` when ignored.
 */
export const stateOf = (context: Rule.RuleContext): FileHeaderState | null => {
  const options = (context.options[0] ?? {}) as FileHeaderOptions
  const { ignorePatterns, roleArchive } = resolveOptions(options)
  const isExempt = isIgnoredFile(context.filename, ignorePatterns)
  if (isExempt) return null

  return {
    ...factsOf(context),
    roleArchive,
  }
}
