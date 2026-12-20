/**
 * Types of the file-header family (`file-header`): the top-of-file facts
 *  the check cascade shares and the scan outcome it produces with them.
 *  Keeping the contract in one module keeps the rule module thin
 *  (rules-dir purity).
 * @file file-header-types.ts
 */

import type { RoleArchive, RoleEntry } from './file-header-roles.js'

/** Comment shape the file-header family reads off the parser. */
type FileHeaderComment = {
  /** Start and end offsets of the comment in the file, when the parser exposes them. */
  range?: readonly [number, number] | undefined,

  /** Comment type per the parser: `Block`, `Line` or a shebang payload. */
  type: string,

  /** Raw comment body the parser strips of the markers. */
  value: string,
}

/** Facts one file-header scan shares with its report builders. */
type FileHeaderState = {
  /** Basename with extension the `@file` tag must name. */
  basename: string,

  /** First top-of-file comment that is NOT a tooling directive, or null when absent. */
  candidate: FileHeaderComment | null,

  /**
   * Stacked docblock claiming the `@file` tag of the file, or null when the header stays unique.
   */
  duplicateHeader: FileHeaderComment | null,

  /** Filename as ESLint exposes it (context filename). */
  filename: string,

  /** Offset where a missing header is inserted (after the shebang line and the directives). */
  headerOffset: number,

  /** Role archive resolved from the consumer options (generic default when undeclared). */
  roleArchive: RoleArchive,

  /** Blank-separation verdict after the candidate docblock. */
  separationMissing: boolean,
}

/** Scan outcome: the candidate comment and the insertion offset. */
type CandidateScan = {
  /** First non-tooling comment before the first code node, or null when absent. */
  candidate: FileHeaderComment | null,

  /** Offset after the shebang line and the leading directive comments. */
  headerOffset: number,
}

/** Option surface of the rule. */
type FileHeaderOptions = {
  /** Fallback role phrase when no keyword matches the filename. */
  fallbackRole?: string,

  /** Anchored globs of the files the contract does not watch (tests and Storybook). */
  ignoreFilePatterns?: string[],

  /** Keyword archive mapping path prefixes to architecture role phrases. */
  roleKeywords?: RoleEntry[],
}

/** Options compiled against the repo-relative matchers. */
type ResolvedFileHeaderOptions = {
  /** Matchers compiled from the configured globs, matched against the repo-relative filename. */
  ignorePatterns: readonly RegExp[],

  /** Role archive resolved for the header suggestion. */
  roleArchive: RoleArchive,
}

export type {
  CandidateScan,
  FileHeaderComment,
  FileHeaderOptions,
  FileHeaderState,
  ResolvedFileHeaderOptions,
}
