/**
 * Check that a component's props parameter references `<X>Props` by name instead of an inline
 *  type.
 * @file props-annotation.ts
 */

import type { Rule } from 'eslint'

import { isUndefined } from '../predicates.js'

import { isNode, type Node } from './node.js'

/**
 * Read the plain identifier name from a TypeScript type reference node.
 * @param typeNode Type annotation node; only `TSTypeReference` values with an identifier type name
 *  yield a string.
 * @returns Referenced identifier name, `''` for qualified names and `undefined` for inline type
 *  literals.
 */
const typeNameOf = (typeNode: Node): string | undefined => {
  const isTypeReference = typeNode.type === 'TSTypeReference'
  if (!isTypeReference) return undefined
  const { typeName } = typeNode
  if (!isNode(typeName)) return undefined
  const isPlainName = typeName.type === 'Identifier'
  if (!isPlainName) return ''

  return typeName.name as string | undefined
}

/**
 * Choose the report id for a props annotation that breaks the naming contract.
 * @param typeName Resolved type name, or `undefined` when the annotation is an inline type literal.
 * @returns `inline` for literal annotations and `mismatch` for referenced names outside the
 *  contract.
 */
const propsViolationIdOf = (typeName: string | undefined): string => {
  const isInlineType = isUndefined(typeName)

  return isInlineType ? 'inline' : 'mismatch'
}

/**
 * Validate that a props parameter is annotated with the component's `<X>Props` type.
 * @param context Rule context that emits `untyped`, `inline` or `mismatch` reports on the parameter
 *  or its type node.
 * @param componentName Declared component name used to build the expected `<X>Props` type
 *  reference.
 * @param param First parameter of the component function; its type annotation is unwrapped and
 *  compared against the contract.
 */
const checkPropsAnnotation = (
  context: Rule.RuleContext,
  componentName: string,
  param: Node,
): void => {
  const annotation = param.typeAnnotation as Node | undefined
  const isMissingAnnotation = isUndefined(annotation)
  if (isMissingAnnotation) {
    context.report({ messageId: 'untyped', node: param })

    return
  }
  const typeNode = annotation.typeAnnotation as Node | undefined
  if (!isNode(typeNode)) return
  const typeName = typeNameOf(typeNode)
  const isContractMatch = typeName === `${componentName}Props`
  if (isContractMatch) return
  context.report({ messageId: propsViolationIdOf(typeName), node: typeNode })
}

export { checkPropsAnnotation }
