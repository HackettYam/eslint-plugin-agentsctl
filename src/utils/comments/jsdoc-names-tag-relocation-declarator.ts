/**
 * Declarator resolution of the property relocation inputs of the tag-name check of
 *  `agentsctl/jsdoc-names`, ported from the `eslint-plugin-jsdoc` `check-tag-names` rule:
 *  the object members behind one variable declaration (the object expression init or the
 *  TS type literal annotation).
 * @file jsdoc-names-tag-relocation-declarator.ts
 */

import type { Rule } from 'eslint'

import {
  isDefined,
  isEquals,
  isRecord,
} from '../predicates.js'

import { indexObjectMembers } from './jsdoc-names-tag-relocation-index.js'
import type {
  LooseDeclarator,
  LooseNodeTyped,
  LooseObjectCarrier,
  LooseStatementCarrier,
  LooseTypeLiteral,
} from './jsdoc-names-tag-relocation-types.js'

/**
 * Resolves the object members of one declarator (the vendor declarator branch: the object
 *  expression init or the TS type literal annotation).
 * @param declarator Loose declarator node of the variable declaration.
 * @returns Name-to-member map of the object, `null` when the declarator hosts none.
 */
const resolveDeclaratorProperties = (
  declarator: LooseDeclarator,
): Map<string, Rule.Node> | null => {
  const isObjectInit = (
    isRecord(declarator.init)
    && isEquals((declarator.init as LooseNodeTyped).type, 'ObjectExpression')
  )
  if (isObjectInit) {
    return indexObjectMembers((declarator.init as LooseObjectCarrier).properties)
  }

  const typeAnnotation = (
    isEquals(declarator.id.type, 'Identifier')
      ? declarator.id.typeAnnotation?.typeAnnotation
      : undefined
  )
  const isTypeLiteral = (
    isRecord(typeAnnotation)
    && isEquals((typeAnnotation as LooseNodeTyped).type, 'TSTypeLiteral')
  )
  if (isTypeLiteral) {
    return indexObjectMembers((typeAnnotation as LooseTypeLiteral).members)
  }

  return null
}

/**
 * Resolves the object members behind one variable declaration node (the vendor
 *  `VariableDeclaration` branch: the first declarator carries the object).
 * @param node Visitor node of the check.
 * @returns Name-to-member map of the object, `null` when the declaration hosts none.
 */
const resolveVariableDeclarationProperties = (
  node: unknown,
): Map<string, Rule.Node> | null => {
  const declarator = (node as LooseStatementCarrier).declarations.at(0)
  const hasDeclarator = isDefined(declarator)

  return hasDeclarator ? resolveDeclaratorProperties(declarator as LooseDeclarator) : null
}

export {
  resolveDeclaratorProperties,
  resolveVariableDeclarationProperties,
}
