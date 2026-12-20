/**
 * Public API of the markdown wrap family (`md-wrap-continuation`): the node translation
 *  (`paragraphOf`), the finding composer (`paragraphWrapFindings`) and the report renderer
 *  (`reportParagraphWrap`) the rule binds. The formula and the line
 *  scan live in `wrap-span.ts`; the metrics stay in `wrap-columns.ts`.
 * @file wrap-check.ts
 */

import type { Rule, SourceCode } from 'eslint'

import { isUndefined } from '../predicates.js'

import type {
  MdNodeCandidate,
  MdParagraphNode,
  WrapFinding,
} from './wrap-shots.js'
import { shallowFindings, wrapSpanOf } from './wrap-span.js'

/**
 * Translates the visitor node of a markdown dialect rule into the wrap
 *  family shape: paragraph nodes only, their position span validated.
 *  Any other node type (or a node without positions) translates to
 *  `undefined`.
 * @param node The node the ESLint visitor received.
 * @returns The paragraph shape, or `undefined` when the node is not one.
 */
export const paragraphOf = (node: unknown): MdParagraphNode | undefined => {
  const candidate = node as MdNodeCandidate
  const { position } = candidate
  const isKnownParagraph = candidate.type === 'paragraph' && !isUndefined(position)
  if (!isKnownParagraph) return undefined

  return { position, type: 'paragraph' }
}

/**
 * Composes the wrap findings of one paragraph node: the shallow
 *  continuation lines reach the rule as report data payloads, and the
 *  rule renders each one through the Spanish `brokenWrap` message.
 * @param sourceCode ESLint source code the family reads lines from.
 * @param node The node the ESLint visitor received.
 * @returns The findings of the wrapped paragraph (empty when none apply).
 */
export const paragraphWrapFindings = (
  sourceCode: SourceCode,
  node: unknown,
): WrapFinding[] => {
  const translated = paragraphOf(node)
  const isKnownParagraph = !isUndefined(translated)
  if (!isKnownParagraph) return []

  const paragraph = translated
  const firstLine = sourceCode.lines[paragraph.position.start.line - 1] ?? ''
  const span = wrapSpanOf(paragraph.position, firstLine)
  const isSpanned = !isUndefined(span)
  if (!isSpanned) return []

  return shallowFindings(sourceCode, span)
}

/**
 * Reports the wrap findings of one paragraph node: every shallow continuation line renders
 *  the `brokenWrap` message with its own data payload, anchored on the paragraph node.
 * @param context Rule context that reports the findings.
 * @param node Paragraph node the markdown dialect visitor received.
 */
export const reportParagraphWrap = (
  context: Rule.RuleContext,
  node: Rule.Node,
): void => {
  for (const finding of paragraphWrapFindings(context.sourceCode, node)) {
    context.report({
      data: finding.data,
      messageId: 'brokenWrap',
      node,
    })
  }
}
