/**
 * TypeScript signature-member property-name extraction for the `agentsctl/jsdoc-names`
 *  check, ported verbatim from the `eslint-plugin-jsdoc` utils: the member key for plain
 *  members, or a key-plus-nested-names pair when the member types a type literal.
 * @file jsdoc-names-params-signature.ts
 */

import { isEquals } from '../predicates.js'

import type { LooseParamNode } from './jsdoc-names-param-node-types.js'
import type { ParamNameInfo } from './jsdoc-names-param-types.js'

/**
 * Extracts the property name(s) of a TypeScript signature member: the member key for plain
 *  members, or a key-plus-nested-names pair when the member types a type literal (the vendor
 *  `getPropertiesFromPropertySignature`). Index and construct/call signatures yield
 *  `undefined` (the vendor non-property list).
 * @param propSignature Signature member whose property names are extracted.
 * @returns The member name, the name-plus-nested-pair, or `undefined` for index and
 *  construct/call signatures.
 */
export const getPropertiesFromPropertySignature = (
  propSignature: LooseParamNode,
): string | [string, ParamNameInfo[]] | undefined => {
  const nonPropertyTypes = [
    'TSIndexSignature',
    'TSConstructSignatureDeclaration',
    'TSCallSignatureDeclaration',
  ]
  const isNonProperty = nonPropertyTypes.includes(propSignature.type)
  if (isNonProperty) {
    return undefined
  }

  const innerAnnotation = propSignature.typeAnnotation?.typeAnnotation
  const isTypeLiteral = isEquals(innerAnnotation?.type, 'TSTypeLiteral')
  if (!isTypeLiteral) {
    return propSignature.key?.name
  }

  const memberNames: ParamNameInfo[] = (innerAnnotation?.members ?? []).map((member) => {
    return getPropertiesFromPropertySignature(member)
  })

  return [propSignature.key?.name ?? '', memberNames]
}
