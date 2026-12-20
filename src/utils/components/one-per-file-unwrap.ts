/**
 * Unwrap export statements to the declaration they carry for the shared one-per-file and
 *  module walks.
 * @file one-per-file-unwrap.ts
 */

import { typeOf } from '../ast/guards.js'
import { isDefined } from '../predicates.js'

import type { Node } from './node.js'

/**
 * Test whether an export carries a non-null declaration child worth unwrapping.
 * @param value Raw `declaration` field of an export statement, possibly `undefined` or `null` for
 *  re-exports.
 * @returns True when the child exists, false for missing declarations so the caller keeps the
 *  original statement.
 */
const declaredChild = (value: unknown): value is Node => (isDefined(value))

const isExportStatement = (value: unknown): boolean => (
  typeOf(value) === 'ExportNamedDeclaration' || typeOf(value) === 'ExportDefaultDeclaration'
)

/**
 * Return the declaration wrapped by an export statement, or the statement itself when it has none.
 * @param statement Module statement; named and default exports are unwrapped while imports and
 *  plain declarations pass through unchanged.
 * @returns Inner declaration when present, otherwise the original statement for downstream
 *  classification.
 */
const unwrapExport = (statement: Node): unknown => {
  if (!isExportStatement(statement)) return statement
  const { declaration: inner } = statement
  if (declaredChild(inner)) return inner

  return statement
}

export { unwrapExport }
