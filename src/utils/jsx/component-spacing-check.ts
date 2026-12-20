/**
 * Reports sibling components packed on one line and fixes them onto separate lines, adding a
 *  blank line when either side is multiline.
 * @file component-spacing-check.ts
 */

import type { Rule } from 'eslint'

import type { Node } from '../components/node-types.js'
import {
  asReportNode,
  asRanged,
  isNode,
} from '../components/node.js'

import { indentFor, lineOf } from './component-spacing-lines.js'
import { isPackedComponentPair } from './component-spacing-pair.js'
import { childrenOf, isWhitespaceText } from './component-spacing-text.js'
import type { PairInput } from './component-spacing-types.js'

/**
 * Checks whether an element spans more than one source line.
 * @param node AST node whose start and end lines are compared.
 * @returns True when the node starts and ends on different lines.
 */
const isMultiline = (node: Node): boolean => (
  lineOf(node, 'start') !== lineOf(node, 'end')
)

/**
 * Reports the packed pair and fixes the gap so the second component starts on its own line with
 *  block indentation.
 * @param input Pair input carrying the rule context, both components and their parent.
 */
const checkPair = (input: PairInput): void => {
  const {
    context,
    first,
    parent,
    second,
  } = input
  const { range: firstRange } = asRanged(first)
  const { range: secondRange } = asRanged(second)
  const gap = isMultiline(first) || isMultiline(second) ? '\n\n' : '\n'
  const replacement = `${gap}${indentFor({
    context,
    first,
    parent,
    second,
  })}`
  context.report({
    fix: (fixer) => fixer.replaceTextRange([firstRange[1], secondRange[0]], replacement),
    messageId: 'lineBreak',
    node: asReportNode(second),
  })
}

/**
 * Walks the JSX children of one parent and reports packed sibling components.
 * @param context Rule context used to report each packed component pair.
 * @param parent JSX element or fragment whose children are inspected.
 */
export const checkJsxChildren = (
  context: Rule.RuleContext,
  parent: unknown,
): void => {
  if (!isNode(parent)) return
  const children = childrenOf(parent)
  children.forEach((child, index) => {
    /** Slot step from the first component to the second across the whitespace separator. */
    const SECOND_COMPONENT_STEP = 2
    const separator = children.at(index + 1)
    if (!separator) return
    const isSeparatedByWhitespace = isWhitespaceText(separator)
    const second = (
      isSeparatedByWhitespace ? children.at(index + SECOND_COMPONENT_STEP) : separator
    )
    if (!second) return
    const isPacked = isPackedComponentPair({
      first: child,
      second,
      separator,
    })
    if (!isPacked) return
    checkPair({
      context,
      first: child,
      parent,
      second,
    })
  })
}

export type { JsxChildrenListener } from './component-spacing-types.js'
