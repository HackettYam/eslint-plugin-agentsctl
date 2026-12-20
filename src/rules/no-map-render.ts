/**
 * `.tsx` lists without a render `.map` (`no-map-render`): composing a collection is delegated
 *  to the list component the consumer declares (`listComponent` option, defaulting to the
 *  shared-UI phrasing), which receives `items` and the component or props for each row. A
 *  `.map` callback that returns JSX is an inline render (the list leaks into the component
 *  tree) and is reported, while data `.map` calls (callbacks without JSX) stay out. The AST
 *  detection lives in `utils/jsx/map-render.ts` and also runs in the Oxlint bridge (no type
 *  info). The rule applies only to product `.tsx` files; tests and Storybook stay out through
 *  the fixtures overlay.
 * @file no-map-render.ts
 */

import type { Rule } from 'eslint'

import { reportMapRender } from '../utils/jsx/map-render-check.js'

export const noMapRender: Rule.RuleModule = {
  create(context) {
    const filename = context.filename.replaceAll('\\', '/')
    if (!filename.endsWith('.tsx')) return {}

    return {
      CallExpression: (node) => reportMapRender(context, node),
    }
  },
  meta: {
    docs: {
      description: 'TSX list rendering composes through the declared list component, never through a .map callback that returns JSX.',
    },
    messages: {
      declaredComponent: 'Render with `.map` in `.tsx`: use the declared list component `{{ component }}` — lists compose without callbacks in the tree.',
      mapRender: 'Render with `.map` in `.tsx`: lists compose through a shared list component (items plus the row component or its props) — callbacks do not render in the tree.',
    },
    schema: [
      {
        additionalProperties: false,
        properties: { listComponent: { type: 'string' } },
        type: 'object',
      },
    ],
    type: 'problem',
  },
}
