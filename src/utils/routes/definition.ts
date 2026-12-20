/**
 * Documents the mechanics of `route-composition-only`: EVERY file under the declared routes
 *  directory lives under the contract. The route DEFINITION file (non-Pascal `<slug>.tsx`,
 *  `__root.tsx`, `index.tsx`) only imports and defines `export const Route =
 *  createXRoute(...)({...})`; its `component` references the route page (imported from the
 *  declared pages directory) or a PURE inline composition (JSX of providers plus view, no
 *  hooks, props as identifiers or literals). Any OTHER file in the directory (components,
 *  helpers, barrels) is a `routeFile`: page and route content live in the pages directory.
 *  Imports of the route file are ONLY the router runtime (`@tanstack/react-router`) and
 *  modules of the route page (the relative reach into the declared pages directory).
 *  `validateSearch` and `beforeLoad` are router contract (config values outside component
 *  slots are not inspected). Surface by families (per `max-definitions-per-file`):
 *  file-layout detectors live in `definition-paths.ts`, option derivation in
 *  `definition-options.ts` + `definition-derive.ts`, contract constants in
 *  `definition-constants.ts`, JSX value
 *  predicates in `definition-values.ts`, element self-check in `definition-elements.ts`,
 *  inline body composition in `definition-composition.ts`, config object in
 *  `definition-component.ts`, and file statements in `definition-statement.ts`. This module
 *  is the original surface: public-face re-export plus the `Program` listener.
 * @file definition.ts
 */

import type { AST, Rule } from 'eslint'

import { isNode } from '../components/node.js'
import { asArray } from '../predicates.js'

import { pagesLabelOf, routesDirMarkOf } from './definition-derive.js'
import { isRouteDefinitionFile, isRouteDirFile } from './definition-paths.js'
import { checkRouteFileStatement } from './definition-statement.js'

export { isRouteDefinitionFile, isRouteDirFile } from './definition-paths.js'

/**
 * Checks every statement of the route definition program body.
 * @param context Rule context used to report statements that break the contract.
 * @param body `Program` body array whose node statements are checked one by one.
 */
export function checkRouteDefinition(context: Rule.RuleContext, body: unknown): void {
  const statements = asArray(body)
  for (const statement of statements) {
    if (!isNode(statement)) continue
    checkRouteFileStatement(context, statement)
  }
}

/**
 * Runs the `Program` listener of the route guard: files outside the declared routes
 *  directory stay out, a non-definition file of the directory reports `routeFile` and the
 *  definition file is walked statement by statement.
 * @param context Rule context used to report the findings.
 * @param program Program node of the visited file.
 */
export const checkRouteProgram = (
  context: Rule.RuleContext,
  program: AST.Program,
): void => {
  const routeDirMark = routesDirMarkOf(context)
  const filename = context.filename.replaceAll('\\', '/')
  if (!isRouteDirFile(filename, routeDirMark)) return
  const isDefinition = isRouteDefinitionFile(filename, routeDirMark)
  if (!isDefinition) {
    context.report({
      data: { pages: pagesLabelOf(context) },
      messageId: 'routeFile',
      node: program,
    })

    return
  }
  checkRouteDefinition(context, program.body)
}
