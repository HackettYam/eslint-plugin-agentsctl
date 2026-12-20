/**
 * Content checks of the `english-content` rule: string `Literal` values and template element
 *  texts run the prose-shape and Spanish gates (`content-shape.ts`, `language.ts`) and report
 *  `spanishContent` — code spans, URLs, regex literals and JSX attribute values skip the scan.
 * @file content-checks.ts
 */

import type { Rule } from 'eslint'

import { typeOf } from '../ast/guards.js'
import { asLooseNode } from '../components/node.js'
import { isDefined, isString } from '../predicates.js'

import { isCandidateValue } from './content-shape.js'
import { isSpanishComment } from './language.js'

/**
 * Reports one `spanishContent` finding when the text reaches the detector: prose-shaped
 *  values and bare words are candidates, other shapes stay out.
 * @param context Rule context that reports the finding.
 * @param node Literal or template element node carrying the text.
 * @param text String value under the language classification.
 */
const reportSpanish = (context: Rule.RuleContext, node: Rule.Node, text: string): void => {
  if (!isCandidateValue(text)) return
  if (!isSpanishComment(text)) return
  context.report({ messageId: 'spanishContent', node })
}

/**
 * Checks one literal: string values that are not regex literals and not JSX attribute copy
 *  run the Spanish scan.
 * @param context Rule context that reports the finding.
 * @param node Literal node whose value is inspected.
 */
export const checkEnglishLiteral = (context: Rule.RuleContext, node: Rule.Node): void => {
  const {
    parent,
    regex,
    value,
  } = asLooseNode(node)
  const isText = isString(value)
  if (!isText) return
  const isPattern = isDefined(regex)
  if (isPattern) return
  const isAttributeCopy = typeOf(parent) === 'JSXAttribute'
  if (isAttributeCopy) return

  reportSpanish(
    context,
    node,
    value,
  )
}

/**
 * Checks one template element: the raw text of the element runs the Spanish scan.
 * @param context Rule context that reports the finding.
 * @param node Template element node whose raw text is inspected.
 */
export const checkEnglishTemplateElement = (context: Rule.RuleContext, node: Rule.Node): void => {
  const inNode = node as { value?: { raw?: string } }
  const { value } = inNode
  const rawText = value?.raw
  const isText = isString(rawText)
  if (!isText) return

  reportSpanish(
    context,
    node,
    rawText,
  )
}
