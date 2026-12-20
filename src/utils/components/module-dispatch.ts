/**
 * Dispatch unwrapped module declarations to the type, function, class and variable checks
 *  after boundary filtering.
 * @file module-dispatch.ts
 */

import type { Rule } from 'eslint'

import { isBoundary } from './module-boundary.js'
import {
  checkClassDeclaration,
  checkFunctionDeclaration,
  checkTypeDeclaration,
  checkVariableDeclaration,
} from './module-checks.js'
import { isNode, type Node } from './node.js'
import { unwrapExport } from './one-per-file.js'

/**
 * Route a declaration node to the check that matches its syntax kind.
 * @param context Rule context forwarded to the selected type, function, class or variable check.
 * @param declared Declaration node unwrapped from its export; interfaces, aliases, functions,
 *  classes and variables have dedicated handlers.
 */
function dispatchModuleDeclaration(context: Rule.RuleContext, declared: Node): void {
  switch (declared.type) {
    case 'TSInterfaceDeclaration':
    case 'TSTypeAliasDeclaration':
      checkTypeDeclaration(context, declared)

      return
    case 'FunctionDeclaration':
      checkFunctionDeclaration(context, declared)

      return
    case 'ClassDeclaration':
      checkClassDeclaration(context, declared)

      return
    case 'VariableDeclaration':
      checkVariableDeclaration(context, declared)

      return
    default:
      return
  }
}

/**
 * Apply the `.tsx` module guard to one statement after skipping module boundaries.
 * @param context Rule context used for reporting and forwarded to the declaration dispatcher.
 * @param statement Statement from the module body; boundary statements return early and exports are
 *  unwrapped before dispatch.
 */
const checkModuleStatement = (context: Rule.RuleContext, statement: Node): void => {
  if (isBoundary(statement)) return
  const declared = unwrapExport(statement)
  if (!isNode(declared)) return
  dispatchModuleDeclaration(context, declared)
}

export { checkModuleStatement }
