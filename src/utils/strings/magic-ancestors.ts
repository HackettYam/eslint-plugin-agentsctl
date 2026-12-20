/**
 * Documents the ancestor exemption of the `magic` family (mechanics of `no-magic-string`): the
 *  canonical declaration point is the only place where the value lives (const/let declarator,
 *  class field, enum member); arguments of exempt calls — bare (`t('key')`) or method calls
 *  matched by property name (`context.report({...})` with `report` in `ignoreCalls`); and the
 *  whole type space (TS nodes - literal types are not magic values).
 * @file magic-ancestors.ts
 */

import type { Rule } from 'eslint'

import { calleeName } from '../ast/guards.js'
import { isDefined, isNull } from '../predicates.js'

import { VALUE_TS_NODES } from './magic-constants.js'

const isExemptAncestorNode = (
  parent: Rule.Node,
  ignoreCalls: ReadonlySet<string>,
): boolean => {
  const isDeclarationValue = (
    parent.type === 'VariableDeclarator'
    || parent.type === 'PropertyDefinition'
  )
  if (isDeclarationValue) {
    return true
  }
  const isIgnoreCall = (
    parent.type === 'CallExpression'
    && ignoreCalls.has(calleeName(parent))
  )
  if (isIgnoreCall) {
    return true
  }
  const { type } = parent as { type: string }

  return type === 'TSEnumMember' || (type.startsWith('TS') && !VALUE_TS_NODES.has(type))
}

/**
 * Returns the parent of a node, or null at the AST root.
 * @param node AST node whose parent reference is read defensively.
 * @returns Parent node, or `null` when the node sits at the root.
 */
const parentOf = (node: Rule.Node): Rule.Node | null => {
  const { parent } = node as { parent?: Rule.Node | null }
  const hasParent = isDefined(parent)

  return hasParent ? parent : null
}

/**
 * Walks ancestors recursively to find one that exempts the literal.
 * @param node Node whose ancestors are tested for exemption.
 * @param ignoreCalls Call names whose arguments are exempt from the magic check.
 * @returns `true` when some ancestor exempts the literal.
 */
function exemptFrom(
  node: Rule.Node,
  ignoreCalls: ReadonlySet<string>,
): boolean {
  const parent = parentOf(node)
  const hasParent = !isNull(parent)
  if (!hasParent) return false

  return (
    isExemptAncestorNode(parent, ignoreCalls)
    || exemptFrom(parent, ignoreCalls)
  )
}

/**
 * Tells whether any ancestor of the node exempts the literal.
 * @param start Node where the upward walk begins.
 * @param ignoreCalls Call names treated as exempt argument positions.
 * @returns `true` when an ancestor matches an exemption rule.
 */
export function isAncestorExempt(
  start: Rule.Node,
  ignoreCalls: ReadonlySet<string>,
): boolean {
  return exemptFrom(start, ignoreCalls)
}
