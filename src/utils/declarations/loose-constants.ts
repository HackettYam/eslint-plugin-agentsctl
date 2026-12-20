/**
 * Constants of the loose-declaration mechanics: the init node kinds that hold a function or
 *  class value (exempt) and the type declaration nodes that count as loose types.
 * @file loose-constants.ts
 */

/** The init node kinds that hold a function or class value (exempt inits). */
export const FUNCTION_INITS = new Set([
  'ArrowFunctionExpression',
  'CallExpression',
  'ClassExpression',
  'FunctionExpression',
])

/** The type declaration nodes that count as loose types. */
export const TYPE_NODES = new Set([
  'TSEnumDeclaration',
  'TSInterfaceDeclaration',
  'TSTypeAliasDeclaration',
])
