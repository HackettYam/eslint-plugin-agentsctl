/**
 * Combines the param rewrites with the declaration insert into a single signature fix,
 *  skipping bodies without a block.
 * @file fix.ts
 */

import type { Rule } from 'eslint'

import { isNode, type Node } from '../components/node.js'
import { isNull } from '../predicates.js'

import { bindingNamesOf } from './binding-names.js'
import type { DestructuredParam } from './destructured.js'
import { bodyEditOf } from './fix-body.js'
import { rewriteOf } from './fix-param.js'
import type { FixFactory } from './repeated-types.js'

/**
 * Builds the fixer that rewrites each destructured param and inserts its declarations, or null
 *  without a block body.
 * @param context Rule context used to read source text and indentation.
 * @param fn Function node whose params and body are fixed.
 * @param params Destructured params found in the signature.
 * @returns Fixer producing the signature and body edits, or null when no block body exists.
 */
export const paramFixOf = (
  context: Rule.RuleContext,
  fn: Node,
  params: DestructuredParam[],
): FixFactory | null => {
  const taken = bindingNamesOf(fn)
  const rewrites = params.map((entry) => rewriteOf(
    context,
    entry,
    taken,
  ))
  const declarations = rewrites.map((entry) => entry.declaration)
  const { body } = fn
  const isBlock = isNode(body) && body.type === 'BlockStatement'
  if (!isBlock) return null
  const bodyEdit = bodyEditOf(
    context,
    body,
    declarations,
  )
  const isMissingBody = isNull(bodyEdit)
  if (isMissingBody) return null

  return (fixer) => [
    fixer.replaceTextRange(bodyEdit.range, bodyEdit.text),
    ...rewrites.map((entry) => fixer.replaceTextRange(entry.range, entry.replacement)),
  ]
}

export type { FixFactory }
