/**
 * Documents the non-value borders with a direct child (`magic` family, mechanics of
 *  `no-magic-string`): keys of declarations and properties and the callee of calls and member
 *  access (`obj['key']` is access, not value), the DIRECT comparison against `typeof x`
 *  (language keyword) and the edge cases with nodes outside the ESTree core contract.
 * @file magic-borders.ts
 */

import type { Rule } from 'eslint'

import { asLooseNode } from '../components/node.js'
import { isEquals } from '../predicates.js'

import { KEYS_HOLDERS } from './magic-constants.js'

const isChildKey = (parent: Rule.Node, child: Rule.Node): boolean => {
  const { key } = asLooseNode(parent)

  return isEquals(key, child)
}

const isChildCallee = (parent: Rule.Node, child: Rule.Node): boolean => {
  const { callee } = asLooseNode(parent)

  return isEquals(callee, child)
}

const isChildProperty = (parent: Rule.Node, child: Rule.Node): boolean => {
  const { property } = asLooseNode(parent)

  return isEquals(property, child)
}

/**
 * Detects a direct `typeof` comparison where the string is a language keyword.
 * @param parent Parent node checked for a binary expression with a `typeof` side.
 * @returns `true` when either side is a `typeof` unary expression.
 */
export function insideTypeofComparison(parent: Rule.Node): boolean {
  const isBinary = parent.type === 'BinaryExpression'
  if (!isBinary) {
    return false
  }
  const isTypeof = (side: typeof parent.left): boolean => side.type === 'UnaryExpression' && side.operator === 'typeof'

  return isTypeof(parent.left) || isTypeof(parent.right)
}

/**
 * Decides whether the direct parent exempts the literal child as a non-value
 *  border.
 * @param parent Immediate parent node classified by type and contract role.
 * @param child Child node checked as key, callee, property or module source.
 * @returns `true` when the child occupies an exempt non-value position.
 */
export function isDirectExempt(parent: Rule.Node, child: Rule.Node): boolean {
  const { type: parentType } = parent
  const isKeyHolder = KEYS_HOLDERS.has(parentType)
  if (isKeyHolder) return isChildKey(parent, child)
  const isCallSource = isEquals(parentType, 'CallExpression')
  if (isCallSource) return isChildCallee(parent, child)
  const isMemberSource = isEquals(parentType, 'MemberExpression')
  if (isMemberSource) return isChildProperty(parent, child)

  /*
   * Edge cases with nodes outside the core contract (`JSX*`, `TS*`):
   *  compared by type name so the parent shape is never rebuilt.
   */
  const { type } = parent as { type: string }

  return (
    type === 'ImportDeclaration'
    || type === 'ImportExpression'
    || type === 'ImportAttribute'
    || type === 'ExportNamedDeclaration'
    || type === 'ExportAllDeclaration'
    || type === 'ImportMeta'
    || type === 'TaggedTemplateExpression'
    || type === 'JSXAttribute'
  )
}
