/**
 * Reports of `no-loose-declarations`: every loose constant of a `const` declaration (messageId
 *  `moveConstant`, one per declarator) and the declaration guard (direct or inside a named
 *  export — loose types with `moveType`). Consumer: `loose-check`, while the rule-facing
 *  surface lives on the original path `utils/declarations/loose.ts`.
 * @file loose-report.ts
 */

import type { Rule } from 'eslint'

import { isLooseConstant, isLooseType } from './loose-predicates.js'
import type { DeclarationNode, VarDeclarationNode } from './loose-shape.js'

/**
 * Views the classified declaration as the variable shape: the classification runs on the
 *  minimal declaration shape and the declarator pass needs the variable fields.
 * @param declaration Declaration node already classified as `VariableDeclaration`.
 * @returns The same node typed as the variable shape.
 */
const asVarDeclaration = (
  declaration: unknown,
): VarDeclarationNode => declaration as VarDeclarationNode

/**
 * Reports every loose constant of one `const` declaration.
 * @param context ESLint rule context used to report findings.
 * @param declaration Variable declaration holding the declarators.
 */
const checkDeclarators = (
  context: Rule.RuleContext,
  declaration: VarDeclarationNode,
): void => {
  const isConst = declaration.kind === 'const'
  if (!isConst) {
    return
  }
  declaration.declarations.forEach((declarator) => {
    if (isLooseConstant(declarator)) {
      context.report({
        messageId: 'moveConstant',
        node: declarator as Rule.Node,
      })
    }
  })
}

/**
 * Guards the declaration (direct or inside a named export).
 * @param context ESLint rule context used to report findings.
 * @param declaration Declaration node classified as type or variable.
 */
const checkDeclaration = (
  context: Rule.RuleContext,
  declaration: DeclarationNode,
): void => {
  const { type: nodeType } = declaration
  if (isLooseType(nodeType)) {
    context.report({
      messageId: 'moveType',
      node: declaration,
    })

    return
  }
  const isVariable = nodeType === 'VariableDeclaration'
  if (!isVariable) {
    return
  }
  checkDeclarators(context, asVarDeclaration(declaration))
}

export { checkDeclaration }
