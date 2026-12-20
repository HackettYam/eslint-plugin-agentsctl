/**
 * Walks URL paths (`url-path-constants`): the contract shape is defined by `pathPrefixes`
 *  (from the composition in `structure-sections.ts`) - strings that start with the prefix and
 *  templates with at least one quasi that starts with it (fs globs and `ui/api/lib` copy with
 *  '/api/' in the middle stay out). The TanStack router binding (`createFileRoute('/x')`) is
 *  exempt: the literal is the route id of the router (same decision as `route-path-constants`).
 *  Helper family of the `rules/url-path-constants.ts` module (rule; its `create` composes the
 *  moving parts with the composition option). The literal and template checks live in the
 *  sibling `url-path-constants-literal.ts`.
 * @file url-path-constants-checks.ts
 */

import type { Rule } from 'eslint'

/**
 * Lists the router binding calls whose literal is the route id and therefore
 *  exempt.
 */
const ROUTE_BINDING_CALLS = new Set(['createFileRoute'])

/**
 * Describes the rule options declared by the composition in
 *  `structure-sections.ts`.
 */
export type UrlPathConstantsOptions = {
  declarePatterns?: string[],
  pathPrefixes?: string[],
}

/**
 * Checks whether a text starts with any prefix of the contract.
 * @param text Candidate string compared against every configured prefix.
 * @param prefixes Prefix list that defines the URL shapes under contract.
 * @returns `true` when at least one prefix opens the given text.
 */
export const isShapedValue = (text: string, prefixes: readonly string[]): boolean => (
  prefixes.some((prefix) => text.startsWith(prefix))
)

/**
 * Checks whether a node is an argument of a router binding call.
 * @param node Node whose parent call expression is inspected for a route binding.
 * @returns `true` when the parent callee belongs to the router binding set.
 */
export const isRouteBinding = (node: Rule.Node): boolean => {
  const { parent } = node

  return (
    parent?.type === 'CallExpression'
    && parent.callee.type === 'Identifier'
    && ROUTE_BINDING_CALLS.has(parent.callee.name)
  )
}

/**
 * Reports a loose path so the matching contract constant is used instead.
 * @param context Rule context that emits the `path` finding.
 * @param node Node that anchors the report on the offending literal.
 * @param text Path text trimmed and capped before it travels as report data.
 */
export const reportPath = (
  context: Rule.RuleContext,
  node: Rule.Node,
  text: string,
): void => {
  /** Character ceiling of the report-data preview of the flagged path. */
  const PREVIEW_CEILING = 40
  context.report({
    data: { value: text.trim().slice(0, PREVIEW_CEILING) },
    messageId: 'path',
    node,
  })
}
