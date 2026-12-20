/**
 * Rule runner of the TSX list contract (`rules/no-map-render`): a `.map` call whose callback
 *  renders JSX reports through the declared list component, with the message id chosen by the
 *  option presence. The AST detection lives in `map-render.ts`.
 * @file map-render-check.ts
 */

import type { Rule } from 'eslint'

import { isUndefined } from '../predicates.js'

import { isMapRender } from './map-render.js'

/**
 * Reports the inline render of a `.map` call that returns JSX in its callback: the declared
 *  list component names the fix when the option declares one.
 * @param context Rule context that reports the findings.
 * @param node Call node visited in the product `.tsx` file.
 */
export const reportMapRender = (context: Rule.RuleContext, node: Rule.Node): void => {
  const { listComponent } = (context.options[0] ?? {}) as { listComponent?: string }
  if (!isMapRender(node)) return
  const hasDeclaredComponent = !isUndefined(listComponent)
  context.report({
    data: { component: listComponent ?? '' },
    messageId: hasDeclaredComponent ? 'declaredComponent' : 'mapRender',
    node,
  })
}
