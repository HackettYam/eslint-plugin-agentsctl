/**
 * Module definition census (mechanics of `max-definitions-per-file`): the counted unit is the
 *  top-level DECLARATION of the file — fn, const (per declarator), type, interface and enum
 *  count toward the file cap. Outside the contract: imports, re-exports and classes do NOT
 *  count (re-exports have no inner declaration, and a class is a solid family unit).
 * @file census.ts
 */

import type { Rule } from 'eslint'

import { isUndefined } from '../predicates.js'

import { TYPE_NODE_TYPES } from './census-constants.js'
import type { DeclarationNode } from './census-types.js'

/**
 * Definitions contributed by the statement source: fn and types count as
 *  the whole statement unit, const counts 1 per declarator and the rest
 *  count 0.
 * @param statement Statement whose definitions are counted.
 * @param source Container shape carrying declarations and type.
 * @returns Definition nodes contributed by the statement.
 */
const declarationDefinitions = (statement: Rule.Node, source: DeclarationNode): Rule.Node[] => {
  const isTypeNode = TYPE_NODE_TYPES.has(source.type)
  const isFunctionNode = source.type === 'FunctionDeclaration'
  const isVariableNode = source.type === 'VariableDeclaration'
  const isSingular = isTypeNode || isFunctionNode
  if (isSingular) {
    return [statement]
  }
  if (isVariableNode) {
    return source.declarations ?? []
  }

  return []
}

/**
 * Definitions of the statement: a default fn export counts whole, a named
 *  export exposes its inner declaration and the rest is classified.
 *  `undefined` means the statement is not countable (simple import or
 *  re-export).
 * @param statement Top-level statement whose definitions are resolved.
 * @returns Definition nodes contributed by the statement.
 */
const definitionNodes = (statement: Rule.Node): Rule.Node[] => {
  const node = statement as DeclarationNode
  const isDefaultExport = node.type === 'ExportDefaultDeclaration'
  const isFunctionBody = node.declaration?.type === 'FunctionDeclaration'
  const isDefaultFnExport = isDefaultExport && isFunctionBody
  if (isDefaultFnExport) {
    return [statement]
  }
  const isNamedExport = node.type === 'ExportNamedDeclaration'
  const source = isNamedExport ? node.declaration ?? undefined : node
  const isUndeclared = isUndefined(source)
  if (isUndeclared) {
    return []
  }

  return declarationDefinitions(statement, source)
}

/**
 * Top-level definitions of the file, in declaration order. Statements come
 *  from the visitor AST (ESLint or TSESTree), and only their `type` and
 *  export wrapper matter to the census.
 * @param statements Statements of the file module body.
 * @returns Definition nodes in declaration order.
 */
export const countModuleDefinitions = (
  statements: readonly unknown[],
): Rule.Node[] => statements.flatMap((statement) => definitionNodes(statement as Rule.Node))
