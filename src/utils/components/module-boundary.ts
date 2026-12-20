/**
 * Classify exempt module boundaries and `.tsx` file kinds for the `no-component-logic` module
 *  guard.
 * @file module-boundary.ts
 */

import { isNullish } from '../predicates.js'

import {
  BOUNDARY_KINDS,
  PASCAL_FILE,
  ROUTE_FILE,
} from './module-boundary-constants.js'
import type { Node } from './node.js'

/**
 * Detect a named export without a declaration, the shape used by type-only re-exports.
 * @param statement Module statement; it qualifies only when it is an `ExportNamedDeclaration` whose
 *  `declaration` is absent.
 * @returns True for declaration-less named exports, false for definition exports and other
 *  statements.
 */
const isBareReexport = (statement: Node): boolean => {
  const isNamedExport = statement.type === 'ExportNamedDeclaration'
  if (!isNamedExport) return false
  const { declaration } = statement

  return isNullish(declaration)
}

/**
 * Decide whether a module statement is exempt from the component-only guard.
 * @param statement Statement from the module body; imports, default/all exports and bare re-exports
 *  all pass.
 * @returns True when the statement belongs to the module boundary, false when it declares module
 *  content.
 */
const isBoundary = (statement: Node): boolean => {
  const isModuleEdge = BOUNDARY_KINDS.has(statement.type)
  if (isModuleEdge) return true

  return isBareReexport(statement)
}

export {
  PASCAL_FILE,
  ROUTE_FILE,
  isBoundary,
}
