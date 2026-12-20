/**
 * Literal checks of the URL paths contract (`url-path-constants`): the string literal and
 *  template literal listeners report the first loose path text, one finding per node in
 *  quasi order. The router binding argument (`createFileRoute('/x')`) and the values
 *  outside the declared prefixes stay out. The prefixes are re-read from the composition
 *  options per visit (same values the rule gate composes). Sibling of
 *  `url-path-constants-checks.ts` (shape, binding and report).
 * @file url-path-constants-literal.ts
 */

import type { Rule } from 'eslint'

import { isString } from '../predicates.js'

import {
  isRouteBinding,
  isShapedValue,
  reportPath,
  type UrlPathConstantsOptions,
} from './url-path-constants-checks.js'

/**
 * Reads the URL prefix list the composition declares.
 * @param context Rule context whose options declare the path prefixes.
 * @returns Prefix list that defines the URL shapes under contract.
 */
const prefixesOf = (context: Rule.RuleContext): string[] => {
  const options = (context.options[0] ?? {}) as UrlPathConstantsOptions

  return options.pathPrefixes ?? []
}

/**
 * Tells whether the candidate text stays outside the URL path contract: the literal is a
 *  router binding argument or its value is not prefix-shaped.
 * @param node Literal node whose parent call is inspected for the router binding.
 * @param text Candidate text compared against the configured prefixes.
 * @param prefixes Prefix list that defines the URL shapes under contract.
 * @returns `true` when the literal is exempt from the path contract.
 */
const isExemptPath = (node: Rule.Node, text: string, prefixes: readonly string[]): boolean => {
  const isBinding = isRouteBinding(node)
  const isUnshaped = !isShapedValue(text, prefixes)

  return isBinding || isUnshaped
}

/**
 * Checks one string literal: a loose URL path is reported so the matching contract constant
 *  is imported instead (router binding arguments and unshaped values stay out).
 * @param context Rule context that emits the `path` finding.
 * @param node Literal node visited by the rule listener.
 */
export const checkUrlLiteral = (context: Rule.RuleContext, node: Rule.Node): void => {
  const isLiteral = node.type === 'Literal'
  if (!isLiteral) return
  const { value } = node
  const isText = isString(value)
  if (!isText) return
  const text = value
  const isExempt = isExemptPath(
    node,
    text,
    prefixesOf(context),
  )
  if (isExempt) return

  reportPath(
    context,
    node,
    text,
  )
}

/**
 * Checks one template literal: the first quasi whose text is a loose URL path is reported
 *  (one finding per template, same report order as the quasis).
 * @param context Rule context that emits the `path` finding.
 * @param node Template literal node visited by the rule listener.
 */
export const checkUrlTemplate = (context: Rule.RuleContext, node: Rule.Node): void => {
  const isTemplate = node.type === 'TemplateLiteral'
  if (!isTemplate) return
  for (const quasi of node.quasis) {
    const { value } = quasi
    const { raw: text } = value
    const isExempt = isExemptPath(
      node,
      text,
      prefixesOf(context),
    )
    if (isExempt) continue

    reportPath(
      context,
      node,
      text,
    )

    return
  }
}
