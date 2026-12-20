/**
 * Value checks of the `no-magic-string` rule: the `Literal` and plain `TemplateLiteral`
 *  values run the exemption ladder (threshold, borders and ancestors) and report the magic
 *  message with the trimmed preview. The classification mechanics live in `magic.ts`
 *  (threshold), `magic-borders.ts` (direct borders) and `magic-ancestors.ts` (ancestors).
 * @file magic-checks.ts
 */

import type { Rule } from 'eslint'

import { asLooseNode } from '../components/node.js'
import {
  asArray,
  isNull,
  isString,
  isUndefined,
} from '../predicates.js'

import { PREVIEW_CEILING } from './magic-constants.js'
import type {
  NoMagicStringConfig,
  TemplateCooked,
} from './magic-shape.js'
import {
  insideTypeofComparison,
  isAncestorExempt,
  isDirectExempt,
  isMagic,
} from './magic.js'

/**
 * Reports one `magic` finding with the trimmed value preview of the flagged literal.
 * @param context Rule context that reports the finding.
 * @param node Literal or template node carrying the flagged value.
 * @param value String value already accepted as magic.
 */
const reportMagic = (context: Rule.RuleContext, node: Rule.Node, value: string): void => {
  context.report({
    data: { value: value.trim().slice(0, PREVIEW_CEILING) },
    messageId: 'magic',
    node,
  })
}

/**
 * Extracts the magic value of one literal or template: the value survives the threshold and
 *  the border and ancestor exemptions, and `undefined` marks an exempt node.
 * @param node Literal or template node whose value and ancestors are classified.
 * @param value Extracted string candidate of the node.
 * @param config Derived config with the threshold, allow patterns and ignore calls.
 * @returns The string value to report, or `undefined` when the value is exempt.
 */
const magicValueOf = (
  node: Rule.Node,
  value: unknown,
  config: NoMagicStringConfig,
): string | undefined => {
  const { parent } = node
  if (!isString(value)) return undefined
  const isMagicValue = isMagic(value, config)
  if (!isMagicValue) return undefined
  const isBorderExempt = (
    isNull(parent)
    || insideTypeofComparison(parent)
    || isDirectExempt(parent, node)
  )
  if (isBorderExempt) return undefined
  const isExemptAncestor = isAncestorExempt(node, config.ignoreCalls)
  if (isExemptAncestor) return undefined

  return value
}

/**
 * Checks one literal: a magic value reports the shared-constant message.
 * @param context Rule context that reports the finding.
 * @param node Literal node whose value is inspected.
 * @param config Derived config with the threshold, allow patterns and ignore calls.
 */
export const checkMagicLiteral = (
  context: Rule.RuleContext,
  node: Rule.Node,
  config: NoMagicStringConfig,
): void => {
  const { value } = asLooseNode(node)
  const magicValue = magicValueOf(
    node,
    value,
    config,
  )
  if (isUndefined(magicValue)) return
  reportMagic(
    context,
    node,
    magicValue,
  )
}

/**
 * Checks one template: a plain template (no interpolation) runs the same exemption ladder
 *  over its cooked text, and templates with expressions stay out.
 * @param context Rule context that reports the finding.
 * @param node Template-literal node whose quasis are inspected.
 * @param config Derived config with the threshold, allow patterns and ignore calls.
 */
export const checkMagicTemplate = (
  context: Rule.RuleContext,
  node: Rule.Node,
  config: NoMagicStringConfig,
): void => {
  const template = asLooseNode(node)
  const isPlainTemplate = asArray(template.expressions).length === 0
  const first = asArray(template.quasis)[0] as TemplateCooked | undefined
  const value = isPlainTemplate ? first?.value?.cooked : undefined
  const magicValue = magicValueOf(
    node,
    value,
    config,
  )
  if (isUndefined(magicValue)) return
  reportMagic(
    context,
    node,
    magicValue,
  )
}
