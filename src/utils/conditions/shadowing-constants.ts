/**
 * Constants of the binding-shadow family: the function-like node kinds and the function
 *  nodes whose parameters declare local bindings.
 * @file shadowing-constants.ts
 */

/** The node kinds that open a function-like scope. */
export const FUNCTION_LIKE = new Set([
  'ArrowFunctionExpression',
  'ClassDeclaration',
  'FunctionDeclaration',
  'FunctionExpression',
])

/** The function nodes whose parameter lists declare bindings. */
export const FUNCTION_NODES = new Set([
  'ArrowFunctionExpression',
  'FunctionDeclaration',
  'FunctionExpression',
])
