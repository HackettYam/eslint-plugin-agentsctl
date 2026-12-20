# `agentsctl/route-composition-only`

The routes directory holds pure composition. EVERY file under the declared routes directory
  follows the contract: the definition file (non-Pascal `<slug>.tsx`, `__root.tsx`,
  `index.tsx`) only imports the router runtime plus the route page modules and defines
  `export const Route = createXRoute(...)({...})`, and any other file is a finding — page
  and route content live in the declared pages directory.

## How it works

- Scopes itself to files whose path contains `/<routesDir>/` (default `src/routes`).
- A non-Pascal definition file may only hold imports and the canonical `Route` export
  declarator; any other statement reports `statement`.
- Route imports must come from `@tanstack/react-router` or from the relative reach into the
  declared pages directory; anything else reports `routeImport`.
- The `Route` initializer must call a router factory (the `create...Route` family:
  `createFileRoute`, `createRootRoute`); a non-factory initializer reports `statement` on
  the declarator.
- Component slots (`component`, `notFoundComponent`) accept an imported identifier or an
  inline arrow whose body is a pure JSX composition — no hooks, no declarations, no
  callbacks, no computed props; violations report `routeLogic` or `propLogic`.
- Any other file under the routes directory (PascalCase page components included) reports
  `routeFile` on the whole `Program`.
- Reports only; the rule never edits code (no autofix).

## Exemptions

- Config keys other than the component slots (`validateSearch`, `beforeLoad`, ...): the
  router contract values are not inspected — only `component` and `notFoundComponent` are
  walked.

## Correct

```tsx
import { View } from '../app/pages/demo/View'

export const Route = createFileRoute({ component: View })
```

```tsx
export const Route = createFileRoute({
  component: () => <Providers><DemoView /></Providers>,
})
```

The first block references the imported route page; the second is a pure inline composition
  of providers plus view, with no hooks and no callbacks.

## Incorrect

```tsx
import { useState } from 'react'

export const Route = createFileRoute({ component: View })
```

```tsx
export const Route = createFileRoute({ component: () => <View onClick={handle()} /> })
```

The first import sits outside the router-or-pages allowlist (`routeImport`), and the inline
  callback prop is wiring that belongs to the route page (`propLogic`). A PascalCase
  `DemoPage.tsx` under the routes directory reports `routeFile` on the whole module.

## Options

| Option | Rule default | Description |
| --- | --- | --- |
| `routesDir` | `'src/routes'` | Routes directory of the file-based router (posix, repo-rooted); drives the file scope. |
| `pagesDir` | `'src/pages'` | Pages directory hosting the route pages; drives the import allowlist and the message labels. |

No section of the package composes it yet; consumers opt in. The platform composition is the
  reference consumer: the frontend scope composes the record with `pagesDir` set to
  `'src/app/pages'` while the routes directory keeps the TanStack convention. Consumer
  entries must declare the FULL option object: an `extras` record replaces the whole rule
  key.

## When to use it

- TanStack file-based routing with a separate pages directory: route files stay
  wiring-free, and the pages directory owns the content.
- Migration audits: each finding names exactly what has to move out of the routes
  directory.

## When not to use it

- Projects that keep page components inside the routes directory: every page file would
  report `routeFile` — adopt the pages directory first.
- Routers outside the `create...Route` factory family: the declarator check would reject
  their route definitions.

## References

- Related: `agentsctl/route-path-constants` (navigation paths come from the contract) and
  `agentsctl/no-inline-conditional-jsx` (unconditional render in TSX).
- Mechanics: `src/utils/routes/definition.ts` with the family siblings (`definition-*.ts`:
  paths, options, derive, constants, values, elements, composition, component, statement).
