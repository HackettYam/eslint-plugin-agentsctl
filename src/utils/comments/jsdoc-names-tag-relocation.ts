/**
 * Property relocation inputs of the tag-name check of `agentsctl/jsdoc-names`, ported from
 *  the `eslint-plugin-jsdoc` `check-tag-names` rule: the JSDoc probe over a property, the
 *  relocatable tag decision and the attached-object resolution (with the named
 *  export-wrapper reduction).
 * @file jsdoc-names-tag-relocation.ts
 */

import type { Rule } from 'eslint'

import {
  isDefined,
  isEquals,
  isRecord,
} from '../predicates.js'

import { resolveVariableDeclarationProperties } from './jsdoc-names-tag-relocation-declarator.js'
import type {
  LooseNodeTyped,
  LooseStatementCarrier,
} from './jsdoc-names-tag-relocation-types.js'

/**
 * Tells whether a property node already carries a JSDoc block comment (the vendor
 *  `propertyHasJsdoc`, which blocks the relocation onto it).
 * @param sourceCode Source code of the lint pass.
 * @param propNode Property node of the object.
 * @returns True when a JSDoc block sits before the property.
 */
const propertyHasJsdoc = (
  sourceCode: NonNullable<Rule.RuleContext['sourceCode']>,
  propNode: Rule.Node,
): boolean => {
  return sourceCode.getCommentsBefore(propNode).some((comment) => {
    return isEquals(comment.type, 'Block') && comment.value.startsWith('*')
  })
}

/**
 * Tells whether a tag name is relocatable to the object properties (the vendor
 *  `isRelocatablePropertyTag`: the `property` tag and the `prop` alias without a
 *  preference entry, which is always true at the house defaults).
 * @param tagName Tag name as written in the comment.
 * @returns True when the tag description may move onto a property.
 */
const isRelocatablePropertyTag = (tagName: string): boolean => {
  const isPropertyTag = isEquals(tagName, 'property')
  const isPropAlias = isEquals(tagName, 'prop')

  return isPropertyTag || isPropAlias
}

/**
 * Resolves the object whose properties can receive moved docs (the vendor
 *  `getAttachedObjectProperties`: the visitor node reduced through the named export
 *  wrapper to an object expression or a type literal).
 * @param node Visitor node of the check, `null` for the unclaimed tail.
 * @returns Name-to-member map of the object, `null` when the node hosts none.
 */
const getAttachedObjectProperties = (node: unknown): Map<string, Rule.Node> | null => {
  if (!isRecord(node)) {
    return null
  }

  const { type: nodeType } = node as LooseNodeTyped
  const isExportWrapper = isEquals(nodeType, 'ExportNamedDeclaration')
  if (isExportWrapper) {
    const { declaration: exported } = node as LooseStatementCarrier
    const hasExported = isDefined(exported)

    return hasExported ? getAttachedObjectProperties(exported) : null
  }

  const isVariableDeclaration = isEquals(nodeType, 'VariableDeclaration')

  return isVariableDeclaration ? resolveVariableDeclarationProperties(node) : null
}

export {
  getAttachedObjectProperties,
  isRelocatablePropertyTag,
  propertyHasJsdoc,
}
