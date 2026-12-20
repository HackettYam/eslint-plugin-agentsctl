/**
 * Prepares the text edit that inserts the destructuring declarations at the top of the body,
 *  respecting comments and indentation.
 * @file fix-body.ts
 */

import type { Rule } from 'eslint'

import { asRanged, type Node } from '../components/node.js'
import { isNull } from '../predicates.js'

import { blockInfoOf } from './fix-body-block.js'
import { indentAt } from './fix-body-indent.js'
import { tailOf } from './fix-body-tail.js'
import type { TextEdit } from './fix-body-types.js'

/**
 * Builds the text edit that inserts declarations at the start of the block body with normalized
 *  indentation.
 * @param context Rule context used to read indentation and tokens.
 * @param bodyNode Function body node expected to be a block statement.
 * @param declarations Declaration texts to insert, indented and joined.
 * @returns Text edit for the insert, or null when the body or its anchors are missing.
 */
export const bodyEditOf = (
  context: Rule.RuleContext,
  bodyNode: Node,
  declarations: string[],
): TextEdit | null => {
  const info = blockInfoOf(context, bodyNode)
  const isMissingInfo = isNull(info)
  if (isMissingInfo) return null
  const { anchorRange, body } = info
  const { range: bodyRange } = asRanged(body)
  const baseIndent = indentAt(context, bodyRange[0])
  const indent = `${baseIndent}  `
  const declarationsText = declarations.join(`\n${indent}`)
  const { boundary, tail } = tailOf(
    info,
    baseIndent,
    indent,
  )

  return {
    range: [anchorRange[1], boundary],
    text: `\n${indent}${declarationsText}${tail}`,
  }
}
