/**
 * Named route paths (`route-path-constants`): navigation `to`/`from` values consume the route
 *  paths contract the consumer declares (`contractLabel` option — the shared constants module
 *  holding the navigable paths) and never loose string literals (`'/runs'`, `'/terminals'`,
 *  ...). Single source: adding a view means adding the contract entry, while a loose literal
 *  breaks in silence when the path changes. Route file ids (`createFileRoute('/x')`) are not
 *  policed: they are the TanStack router binding, whose generator demands a string literal
 *  (constants are not accepted), and that contract is validated against the generated tree in
 *  the consumer's route tests. Tests and fixtures: the test overlay turns the rule off. The
 *  helper family (property and JSXAttribute walk) lives in
 *  `utils/routes/route-path-constants-checks.ts`.
 * @file route-path-constants.ts
 */

import type { Rule } from 'eslint'

import { checkJsxAttribute, checkProperty } from '../utils/routes/route-path-constants-checks.js'

export const routePathConstants: Rule.RuleModule = {
  create(context) {
    return {
      JSXAttribute: (node: Rule.Node) => checkJsxAttribute(context, node),
      Property: (node) => checkProperty(context, node),
    }
  },
  meta: {
    docs: { description: 'Navigation paths (to/from) come from the declared route paths contract, never string literals.' },
    messages: {
      literal: 'Route path as a string literal: consume {{ contract }} — paths live in a single source.',
    },
    schema: [
      {
        additionalProperties: false,
        properties: { contractLabel: { type: 'string' } },
        type: 'object',
      },
    ],
    type: 'problem',
  },
}
