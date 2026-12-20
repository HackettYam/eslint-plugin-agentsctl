/**
 * Route directories hold pure composition (`route-composition-only`): EVERY file under the
 *  declared routes directory follows the contract. The definition file (non-Pascal
 *  `<slug>.tsx`, `__root.tsx`) only imports and defines
 *  `export const Route = createXRoute(...)({...})` — the `component` references the route
 *  page (imported from the declared pages directory) or a pure inline composition of
 *  providers plus view, with no hooks, no callbacks and no computed props, because the route
 *  only renders the already configured view or wrapper and passes the required props. Any
 *  OTHER file in the directory (components, helpers, barrels) is a `routeFile`: page and
 *  route content live in the declared pages directory. The directories come from the
 *  consumer options (`routesDir` defaults to the TanStack convention `src/routes`, `pagesDir`
 *  to `src/pages`); the messages and the import allowlist derive from them. The mechanics
 *  live in `utils/routes/definition.ts` — this module only applies the guard.
 * @file route-composition-only.ts
 */

import type { Rule } from 'eslint'

import { checkRouteProgram } from '../utils/routes/definition.js'

export const routeCompositionOnly: Rule.RuleModule = {
  create(context) {
    return {
      Program: (program) => checkRouteProgram(context, program),
    }
  },
  meta: {
    docs: {
      description: 'The declared routes directory holds ONLY route definitions importing only @tanstack/react-router and the declared pages directory: imported page component or inline providers + view, no hooks or wiring.',
    },
    messages: {
      componentValue: '`component` references the route page (imported from {{ pages }}/) or a pure inline composition of providers + view.',
      propLogic: 'Prop with inline logic in the route: only pass configured identifiers/literals — props wiring lives in the route page ({{ pages }}/).',
      routeFile: 'Extra file in the routes directory: it only defines routes (slug/__root) — the page/route content lives in {{ pages }}/*.',
      routeImport: 'Import outside the route contract: the file only consumes `@tanstack/react-router` and the route page ({{ pages }}/*) — wiring lives in the page.',
      routeLogic: 'Inline logic in the route component: it only renders the already configured page — hooks/callbacks/computed props live in the route page ({{ pages }}/).',
      statement: 'Declaration outside the route contract: the file only imports and defines `export const Route = createXRoute(...)({...})` — hooks/functions/constants live in the route page ({{ pages }}/...) or its scope modules.',
    },
    schema: [
      {
        additionalProperties: false,
        properties: {
          pagesDir: { type: 'string' },
          routesDir: { type: 'string' },
        },
        type: 'object',
      },
    ],
    type: 'problem',
  },
}
