/**
 * Options of `route-composition-only`: the directories the consumer declares. The routes
 *  directory keeps the TanStack file-based-routing convention (`src/routes`) and the pages
 *  directory defaults to `src/pages` — each consumer sets its own layout. The derivations the
 *  contract consumes live in `definition-derive.ts`.
 * @file definition-options.ts
 */

import type { Rule } from 'eslint'

/** Option surface of the route composition rule. */
type RouteCompositionOptions = {
  /** Repo-rooted pages directory where the route pages live (posix, e.g. `app/pages`). */
  pagesDir?: string,

  /** Repo-rooted routes directory of the file-based router (posix, e.g. `src/routes`). */
  routesDir?: string,
}

/** Routes directory convention of the TanStack file-based router. */
const DEFAULT_ROUTES_DIR = 'src/routes'

/** Pages directory default when the consumer declares none. */
const DEFAULT_PAGES_DIR = 'src/pages'

/**
 * Reads the declared routes directory.
 * @param context Rule context whose options declare the layout.
 * @returns Routes directory of the consumer, or the router convention default.
 */
const routesDirOf = (context: Rule.RuleContext): string => {
  const options = (context.options[0] ?? {}) as RouteCompositionOptions

  return options.routesDir ?? DEFAULT_ROUTES_DIR
}

/**
 * Reads the declared pages directory.
 * @param context Rule context whose options declare the layout.
 * @returns Pages directory of the consumer, or the generic default.
 */
const pagesDirOf = (context: Rule.RuleContext): string => {
  const options = (context.options[0] ?? {}) as RouteCompositionOptions

  return options.pagesDir ?? DEFAULT_PAGES_DIR
}

export type { RouteCompositionOptions }

export { pagesDirOf, routesDirOf }
