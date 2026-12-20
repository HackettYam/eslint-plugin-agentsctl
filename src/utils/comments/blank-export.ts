/**
 * Provide flat `Program` statement classifiers with nullable location safety for the
 *  blank-line and exports-footer rules; the statement shape lives in
 *  `blank-export-types.ts`.
 * @file blank-export.ts
 */

import type { ProgramStatementNode } from './blank-export-types.js'

/**
 * Report whether a `Program` statement is an `ImportDeclaration`.
 * @param statement Statement from the `Program` body, possibly null; only its `type` tag is
 *  compared.
 * @returns True for import declarations, false for every other statement shape.
 */
export const isImportStatement = (statement: ProgramStatementNode | null | undefined): boolean => (
  statement?.type === 'ImportDeclaration'
)

/**
 * Report whether a statement exports a binding through a named or default declaration.
 * @param statement Statement from the `Program` body, possibly null; the check reads only its
 *  `type` tag.
 * @returns True for named and default exports, false for imports and plain statements.
 */
export const isExportStatement = (statement: ProgramStatementNode | null | undefined): boolean => (
  statement?.type === 'ExportNamedDeclaration'
  || statement?.type === 'ExportDefaultDeclaration'
)

/**
 * Read the first line of a statement, falling back to line `0` when locations are missing.
 * @param node Statement whose `loc.start.line` is read; a null node or missing location yields the
 *  sentinel.
 * @returns One-based start line of the statement, or `0` when no location was parsed.
 */
export const startLineOf = (node: ProgramStatementNode | null | undefined): number => (
  node?.loc?.start.line ?? 0
)

/**
 * Read the last line of a statement, falling back to line `0` when locations are missing.
 * @param node Statement whose `loc.end.line` is read; a null node or missing location yields the
 *  sentinel.
 * @returns One-based end line of the statement, or `0` when no location was parsed.
 */
export const endLineOf = (node: ProgramStatementNode | null | undefined): number => (
  node?.loc?.end.line ?? 0
)
