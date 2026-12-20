/**
 * Native date checks of the `no-native-date` rule: the `Date` constructor, statics and type
 *  positions plus the `Intl.DateTimeFormat` formatter report the platform message, so every
 *  timestamp, parse/format and zone query goes through the platform date module
 *  (`apps/shared/date`, the Temporal API home).
 * @file native-date.ts
 */

import type { Rule } from 'eslint'

import { asLooseNode } from '../components/node.js'

/**
 * Reports one platform message on the visited node (the date and formatter messages share
 *  the shape).
 * @param context Rule context that reports the finding.
 * @param node Call, member or type-reference node carrying the usage.
 * @param messageId Message id of the reported usage.
 */
const reportUsage = (
  context: Rule.RuleContext,
  node: Rule.Node,
  messageId: 'dateUsage' | 'intlUsage',
): void => {
  context.report({ messageId, node })
}

/**
 * Tells whether the node is the plain identifier of the given name.
 * @param node Candidate node read as an identifier.
 * @param name Identifier name the node must carry.
 * @returns True when the node is the named identifier.
 */
const isNamedIdentifier = (node: unknown, name: string): boolean => {
  const member = asLooseNode(node)

  return member.type === 'Identifier' && member.name === name
}

/**
 * Checks one call or construction: a bare `Date()` call or a `new Date()` expression reports
 *  the platform date message.
 * @param context Rule context that reports the finding.
 * @param node Call or new-expression node whose callee is inspected.
 */
export const checkDateCallee = (context: Rule.RuleContext, node: Rule.Node): void => {
  const { callee } = asLooseNode(node)
  const isDateUsage = isNamedIdentifier(callee, 'Date')
  if (isDateUsage) {
    reportUsage(
      context,
      node,
      'dateUsage',
    )
  }
}

/**
 * Checks one member access: the `Date` statics report the date message and the
 *  `Intl.DateTimeFormat` chain reports the formatter message.
 * @param context Rule context that reports the finding.
 * @param node Member-expression node whose object and property are inspected.
 */
export const checkDateMember = (context: Rule.RuleContext, node: Rule.Node): void => {
  const { object, property } = asLooseNode(node)
  const isDateUsage = isNamedIdentifier(object, 'Date')
  if (isDateUsage) {
    reportUsage(
      context,
      node,
      'dateUsage',
    )
  }
  const isIntlFormatter = (
    isNamedIdentifier(object, 'Intl')
    && isNamedIdentifier(property, 'DateTimeFormat')
  )
  if (isIntlFormatter) {
    reportUsage(
      context,
      node,
      'intlUsage',
    )
  }
}

/**
 * Checks one type position: a `Date` type reference reports the platform date message.
 * @param context Rule context that reports the finding.
 * @param node Type-reference node whose type name is inspected.
 */
export const checkDateType = (context: Rule.RuleContext, node: Rule.Node): void => {
  const reference = asLooseNode(node)
  const isDateType = isNamedIdentifier(reference.typeName, 'Date')
  if (isDateType) {
    reportUsage(
      context,
      node,
      'dateUsage',
    )
  }
}
