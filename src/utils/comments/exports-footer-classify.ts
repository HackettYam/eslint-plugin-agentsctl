/**
 * Classify module statements as definition exports, re-exports or module edges for the
 *  `exports-footer` rule.
 * @file exports-footer-classify.ts
 */

import type { Rule } from 'eslint'

import { asLooseNode } from '../components/node.js'
import { isNullish } from '../predicates.js'

/**
 * Detect an export that republishes a binding instead of declaring local code.
 * @param statement Statement from the module body; `ExportAllDeclaration` or a named export without
 *  declaration counts as a re-export.
 * @returns True for `export *` and declaration-less named exports, false for imports and definition
 *  exports.
 */
export const isReexport = (statement: Rule.Node): boolean => {
  const { declaration, type } = asLooseNode(statement)
  const isAll = type === 'ExportAllDeclaration'
  const isNamedWithoutBody = (
    type === 'ExportNamedDeclaration'
    && (isNullish(declaration))
  )

  return isAll || isNamedWithoutBody
}

/**
 * Detect an export that defines the module API with its own local declaration.
 * @param statement Statement from the module body; default exports and named exports with a
 *  declaration are definitions.
 * @returns True for definition exports, false for re-exports, imports and plain statements.
 */
export const isDefinitionExport = (statement: Rule.Node): boolean => {
  const { type } = statement as { type: string }
  const isDefault = type === 'ExportDefaultDeclaration'
  const isNamedDefinition = (
    type === 'ExportNamedDeclaration' && !isReexport(statement)
  )

  return isDefault || isNamedDefinition
}

/**
 * Detect a module boundary statement that links the file to other modules.
 * @param statement Statement from the module body; imports and re-exports both qualify as module
 *  edges.
 * @returns True for imports and re-exports, false for declarations and logic.
 */
export const isModuleEdge = (statement: Rule.Node): boolean => {
  const isImport = statement.type === 'ImportDeclaration'

  return isImport || isReexport(statement)
}
