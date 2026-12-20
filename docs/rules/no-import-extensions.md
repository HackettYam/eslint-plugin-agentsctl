# `agentsctl/no-import-extensions`

Relative script imports are extensionless in the Bundler graph: the vite and TS resolvers
  load TypeScript without an extension, so `./registry` is the specifier and
  `./registry.js` is a finding. An extension appears only when the runtime demands it
  (NodeNext graphs) or when the asset NAME needs it (`.module.css` is part of the name,
  not a script). The decision is shape-only, so the same jiti source runs in ESLint and in
  the Oxlint bridge.

## How it works

- Visits `ImportDeclaration` (including `import type`), named re-exports and `export *`,
  dynamic `import()` and the first argument of `vi.mock` / `vi.doMock`.
- A relative specifier (`./` or `../`) whose extension belongs to the script set (`ts`,
  `tsx`, `js`, `jsx`, `mts`, `cts`, `mjs`, `cjs`) reports `extensionless` on the statement
  or call node.
- The decision needs no module resolver: only the specifier shape is inspected, so both
  engines agree byte for byte.
- Reports only; the rule never edits code (no autofix).

## Exemptions

- Non-relative specifiers (bare packages, absolute paths) stay out.
- Query and hash specifiers (`./a.ts?raw`, `./a.ts#x`) stay out: they are asset requests.
- Asset names are not script extensions: `./styles.module.css`, `./data.json` and friends
  are fine.

## Correct

```ts
import { registry } from './registry'
```

```ts
const lazy = await import('./lazy-view')
```

Extensionless relative specifiers are the endorsed shape, static and dynamic alike; an
  asset import such as `import './styles.module.css'` stays legal, because the extension
  belongs to the asset name.

## Incorrect

```ts
import { registry } from './registry.js'
```

```ts
vi.mock('./api/client.tsx', () => ({ client: vi.fn() }))
```

A script extension on a relative specifier reports — on static imports, on export-from, on
  dynamic `import()` and inside `vi.mock` module paths.

## Options

This rule takes no options: the decision is fixed by the specifier shape — a relative
  specifier carrying a script extension reports, and nothing is tunable. No section of the
  package composes it yet; consumers opt in (the platform composition enables it in the
  Bundler scope of the frontend).

## When to use it

- Vite/Bundler frontend graphs: extensionless is the resolver contract, and the rule keeps
  every specifier uniform.
- Shared graphs where both lint engines must agree: the bridge loads the same jiti source.

## When not to use it

- NodeNext graphs (the `cli`/`backend`/`shared` side of a repo): the runtime DEMANDS `.js`
  specifiers, so enabling the rule there would flag the required extensions.
- Mixed graphs where some specifiers must carry extensions: scope the rule to the Bundler
  side through the consumer composition instead.

## References

- Mechanics: `src/utils/imports/extensions.ts` (the specifier classification in
  `extensions-specifier.ts`, the `vi.mock` detection in `extensions-mock.ts`).
- Composition: no section of the package composes it yet — consumers opt in (the platform
  composition enables it in the frontend scope of `config/eslint/platform-preset.ts`).
