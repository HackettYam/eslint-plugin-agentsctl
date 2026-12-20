/**
 * Checks the JSX element of the `route-composition-only` contract: nominal tag, pure attribute
 *  value, nominal attribute guard, shape delegation (spread means a prop with inline logic),
 *  and the walk over the opening element attributes. Child composition lives in
 *  `definition-composition.ts`.
 * @file definition-elements.ts
 */

import type { Rule } from 'eslint'

import { isNode, type Node } from '../components/node.js'
import { asArray, isNullish } from '../predicates.js'

import { pagesLabelOf } from './definition-derive.js'
import { isPlainJsxValue } from './definition-values.js'

/**
 * Accepts a pure attribute value and reports anything else as inline prop logic.
 * @param context Rule context used to report attribute values that carry logic.
 * @param value Attribute value node tested against the pure-value predicate.
 */
function checkAttributeValue(context: Rule.RuleContext, value: Node): void {
  const isPlainValue = isPlainJsxValue(value)
  if (isPlainValue) return
  context.report({
    data: { pages: pagesLabelOf(context) },
    messageId: 'propLogic',
    node: value,
  })
}

/**
 * Validates a nominal attribute: plain name plus pure or shorthand value.
 * @param context Rule context used to report names or values outside the
 *  contract.
 * @param attribute JSX attribute node whose name and value are inspected.
 */
function checkAttributeEntry(context: Rule.RuleContext, attribute: Node): void {
  const { name, value } = attribute
  const isPlainName = isNode(name) && name.type === 'JSXIdentifier'
  if (!isPlainName) {
    context.report({
      data: { pages: pagesLabelOf(context) },
      messageId: 'routeLogic',
      node: attribute,
    })

    return
  }
  const isMissingValue = isNullish(value)
  if (isMissingValue) return
  if (!isNode(value)) return
  checkAttributeValue(context, value)
}

/**
 * Dispatches a JSX attribute by shape; a spread is reported as a prop with
 *  inline logic.
 * @param context Rule context used to report spread attributes and impure
 *  values.
 * @param attribute Attribute node of the opening element being checked.
 */
function checkJsxAttribute(context: Rule.RuleContext, attribute: Node): void {
  const isSpread = attribute.type !== 'JSXAttribute'
  if (isSpread) {
    context.report({
      data: { pages: pagesLabelOf(context) },
      messageId: 'propLogic',
      node: attribute,
    })

    return
  }
  checkAttributeEntry(context, attribute)
}

/**
 * Requires the element tag to be a plain JSX identifier, either html or an
 *  imported component.
 * @param context Rule context used to report member or computed tag names.
 * @param element JSX element whose opening tag name is inspected.
 */
export function checkJsxTag(context: Rule.RuleContext, element: Node): void {
  const { openingElement } = element
  if (!isNode(openingElement)) return
  const { name } = openingElement
  const isPlainTag = isNode(name) && name.type === 'JSXIdentifier'
  if (isPlainTag) return
  context.report({
    data: { pages: pagesLabelOf(context) },
    messageId: 'routeLogic',
    node: openingElement,
  })
}

/**
 * Iterates the opening element attributes and delegates each one to the
 *  attribute guard.
 * @param context Rule context forwarded to every attribute check.
 * @param element JSX element whose opening attributes are collected and checked.
 */
export function checkJsxAttributes(context: Rule.RuleContext, element: Node): void {
  const { openingElement } = element
  if (!isNode(openingElement)) return
  const attributes = asArray(openingElement.attributes)
  for (const candidate of attributes) {
    if (!isNode(candidate)) continue
    checkJsxAttribute(context, candidate)
  }
}
