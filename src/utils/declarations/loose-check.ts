/**
 * Module statement guard of `no-loose-declarations`: top-level or named export with an inline
 *  declaration (`ExportDefaultDeclaration` is exempt). Consumer: the
 *  `rules/no-loose-declarations.ts` rule through the original path
 *  `utils/declarations/loose.ts`.
 * @file loose-check.ts
 */

import type { Rule } from 'eslint'

import { checkDeclaration } from './loose-report.js'
import type { DeclarationNode } from './loose-shape.js'

/**
 * Guards one statement of the module body (top-level or named export).
 * @param context ESLint rule context used to report findings.
 * @param statement Top-level statement inspected by the guard.
 */
const checkStatement = (
  context: Rule.RuleContext,
  statement: Rule.Node,
): void => {
  const node = statement as DeclarationNode
  const isDefaultExport = node.type === 'ExportDefaultDeclaration'
  if (isDefaultExport) {
    return
  }
  const isNamedExport = node.type === 'ExportNamedDeclaration'
  const declaration = (isNamedExport
    ? node.declaration
    : node) as DeclarationNode | undefined
  if (!declaration) {
    return
  }
  checkDeclaration(context, declaration)
}

export { checkStatement }
