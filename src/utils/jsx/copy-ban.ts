/**
 * Guards literal copy on UI props and attribute values for the `i18n-copy-ban` contract.
 * @file copy-ban.ts
 */

import type { Rule } from 'eslint'

import { isString } from '../predicates.js'

import { COPY_PROPERTY_NAMES } from './copy-ban-constants.js'
import type { JSXAttributeNode } from './copy-ban-types.js'

export type {
  I18nCopyBanListener,
  JSXAttributeNode,
  JSXTextNode,
} from './copy-ban-types.js'

/**
 * Converts the JSX listeners record into the listener the rule context returns: the JSX keys
 *  are outside the ESLint core visitor contract, so the record carries them outside the mapped
 *  visitor type and the boundary names the conversion.
 * @param listeners JSX listeners record declared by the bridge rule.
 * @returns The same record typed as the `Rule.RuleListener` face.
 */
export const asListener = (listeners: unknown): Rule.RuleListener => (
  listeners as Rule.RuleListener
)

/**
 * Checks whether an attribute name is an identifier from the banned copy prop list.
 * @param value Attribute name node inspected as a `JSXIdentifier` with a string name.
 * @returns True when the name matches the copy property pattern.
 */
export const isCopiableName = (value: JSXAttributeNode['name']): boolean => {
  const isIdentifier = value.type === 'JSXIdentifier'
  if (!isIdentifier) {
    return false
  }
  const { name } = value
  const isNamed = isString(name)
  if (!isNamed) {
    return false
  }

  return COPY_PROPERTY_NAMES.test(name)
}

/**
 * Checks whether an attribute value is an inline literal, meaning copy written in place.
 * @param value Attribute value node inspected for its `Literal` type.
 * @returns True when the value node is a literal.
 */
export const isLiteralValue = (value: JSXAttributeNode['value']): boolean => {
  const shape = value as { type?: string } | null | undefined

  return shape?.type === 'Literal'
}
