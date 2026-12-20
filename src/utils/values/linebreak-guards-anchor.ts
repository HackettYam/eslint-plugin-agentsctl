/**
 * Groups the guards that detect line breaks beside the `=` and `:` value anchors. Declarators,
 *  type aliases and object properties each resolve their own anchor token before delegating to
 *  the shared check.
 * @file linebreak-guards-anchor.ts
 */

import type { Rule } from 'eslint'

import { asLooseNode } from '../components/node.js'

import type { PropertyHolder } from './linebreak-guards-types.js'
import { checkValueLinebreak } from './linebreak-guards.js'
import {
  anchorTokenOf,
  isColonToken,
  isEqualsToken,
} from './linebreak.js'

/**
 * Reports a variable declarator whose initializer breaks beside `=` or spans lines without a wrap.
 * @param context Rule context supplying tokens and the report sink for the declarator.
 * @param holder Variable declarator node whose `init` value is inspected.
 */
export function checkDeclarator(context: Rule.RuleContext, holder: unknown): void {
  const initNode = asLooseNode(holder).init as Rule.Node
  const equals = anchorTokenOf(
    context,
    initNode,
    isEqualsToken,
  )
  if (!equals) return
  const first = context.sourceCode.getTokenAfter(equals)
  if (!first) return
  checkValueLinebreak(context, {
    anchor: equals,
    besideMessageId: 'noWrapDeclarator',
    first,
    value: initNode,
  })
}

/**
 * Reports a type alias whose right-hand value breaks beside `=` or spans lines without a wrap.
 * @param context Rule context supplying tokens and the report sink for the alias.
 * @param holder Type alias declaration node whose `typeAnnotation` is inspected.
 */
export function checkTypeAlias(context: Rule.RuleContext, holder: unknown): void {
  const valueNode = asLooseNode(holder).typeAnnotation as Rule.Node
  const equals = anchorTokenOf(
    context,
    valueNode,
    isEqualsToken,
  )
  if (!equals) return
  const first = context.sourceCode.getTokenAfter(equals)
  if (!first) return
  checkValueLinebreak(context, {
    anchor: equals,
    besideMessageId: 'noWrapType',
    first,
    value: valueNode,
  })
}

/**
 * Reports a plain object property whose value breaks beside `:` or spans lines without a wrap.
 * @param context Rule context supplying tokens and the report sink for the property.
 * @param holder Object property node, restricted to plain init entries without shorthand or method
 *  form.
 */
export function checkProperty(context: Rule.RuleContext, holder: unknown): void {
  const property = holder as PropertyHolder
  const isPlainInit = property.kind === 'init' && property.shorthand === false && property.method === false
  if (!isPlainInit) return
  const valueNode = property.value as Rule.Node
  const colon = anchorTokenOf(
    context,
    valueNode,
    isColonToken,
  )
  if (!colon) return
  const first = context.sourceCode.getTokenAfter(colon)
  if (!first) return
  checkValueLinebreak(context, {
    anchor: colon,
    besideMessageId: 'noWrap',
    first,
    value: valueNode,
  })
}
