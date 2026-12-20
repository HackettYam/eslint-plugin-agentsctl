/**
 * Walks the route contract (`route-path-constants`): a `Property` or `JSXAttribute` with a
 *  navigation key (`to`/`from`) and a literal path value (absolute `/runs`) is reported
 *  (`literal`) as drift from the declared route paths contract. Helper family of the
 *  `rules/route-path-constants.ts` module (rule, whose two listeners consume only these
 *  checkers). The option and message shapes live in `route-path-constants-shapes.ts`.
 * @file route-path-constants-checks.ts
 */

import type { Rule } from 'eslint'

import { typeOf } from '../ast/guards.js'
import { asLooseNode, isNode } from '../components/node.js'
import { isDefined, isString } from '../predicates.js'

import { contractDataOf } from './route-path-constants-shapes.js'

/** Lists the navigation keys under watch: `to` and `from`. */
const NAV_KEYS = new Set(['to', 'from'])

/**
 * Detects a literal node whose runtime value is a route path.
 * @param node AST node checked for `Literal` type and path-shaped value.
 * @returns `true` when the literal holds an absolute path string.
 */
const isPathLiteral = (node: Rule.Node): boolean => {
  const isLiteral = node.type === 'Literal'
  const { value } = asLooseNode(node)

  return isLiteral && isString(value) && value.startsWith('/')
}

/**
 * Reports a navigation property whose value is a hard-coded route path.
 * @param context Rule context used to report drift from the declared
 *  route paths contract.
 * @param node Property node checked for a `to`/`from` key and literal value.
 */
const checkProperty = (context: Rule.RuleContext, node: Rule.Node): void => {
  const isProperty = node.type === 'Property'
  if (!isProperty) return
  const { key, value } = asLooseNode(node)
  const isNavKey = (
    isNode(key)
    && key.type === 'Identifier'
    && NAV_KEYS.has(key.name as string)
  )
  if (!isNavKey) return
  const isPathValue = isDefined(value) && isPathLiteral(value as Rule.Node)
  if (!isPathValue) return
  context.report({
    data: contractDataOf(context),
    messageId: 'literal',
    node: value as Rule.Node,
  })
}

/**
 * Reports a JSX `to` attribute that hard-codes a route path.
 * @param context Rule context used to report the literal path drift.
 * @param node JSX attribute node checked for a `to` name and literal value.
 */
const checkJsxAttribute = (context: Rule.RuleContext, node: unknown): void => {
  const isAttribute = typeOf(node) === 'JSXAttribute'
  if (!isAttribute) return
  const { name, value } = asLooseNode(node)
  const isToKey = (
    isNode(name)
    && name.type === 'JSXIdentifier'
    && name.name === 'to'
  )
  if (!isToKey) return
  const isPathValue = isDefined(value) && isPathLiteral(value as Rule.Node)
  if (!isPathValue) return
  context.report({
    data: contractDataOf(context),
    messageId: 'literal',
    node: value as Rule.Node,
  })
}

export { checkJsxAttribute, checkProperty }
