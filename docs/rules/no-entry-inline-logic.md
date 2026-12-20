# `agentsctl/no-entry-inline-logic`

Entry files are composition roots: `src/main.{ts,tsx}`, `app.ts` and `server.ts` under
  `src/` hold imports, UPPER_SNAKE contracts and the exported API, and they only compose —
  they never implement. Inline logic, declared types and loose camelCase variables live in
  the family modules of their scope, and the entry consumes them imported.

## How it works

- Activates only on files matching one of the `patterns` globs; every other file is outside
  the contract.
- Visits `Program` and checks every top-level statement with the entry guard.
- Import declarations, `export *`, default exports and re-export lists (`export { x }`)
  pass as module boundaries.
- A non-exported `FunctionDeclaration` or `ClassDeclaration` reports `inlineLogic`: extract
  it into the family module and import it back.
- A `TSInterfaceDeclaration` or `TSTypeAliasDeclaration` reports `inlineType` — exported or
  not, types live with their contract family.
- A `VariableDeclaration` declarator whose name fails the UPPER_SNAKE shape
  (`/^[A-Z][A-Z0-9_]*$/`) reports `looseVariable`: module level only holds UPPER_SNAKE
  contract constants.
- A named export checks its inline declaration too: an exported function or class is
  allowed, while an exported type or loose variable still reports.
- Reports only; the rule never edits code (no autofix).

## Correct

```ts
import { mountApp } from './app/mount-app'
import { APP_PORT } from './app/constants'

mountApp(APP_PORT)
```

```ts
export function main(): void {
  bootApp()
}
```

The first block composes imported modules without declaring logic; the second exports the
  entry API — an exported function declaration is the allowed inline shape.

## Incorrect

```ts
function mountFallback(): void {
  renderError()
}
```

```ts
import { APP_PORT } from './app/constants'

type MountOptions = { strict: boolean }

const port = APP_PORT
```

The unexported function reports `inlineLogic`, the inline type reports `inlineType` and the
  camelCase const reports `looseVariable`.

## Options

| Option | Rule default | Description |
| --- | --- | --- |
| `patterns` | `['**/src/main.ts', '**/src/main.tsx', '**/src/**/app.ts', '**/src/**/server.ts']` | Globs of the files treated as composition entries. |

The package `entryRules` section (`discipline-sections.ts`) composes the record with the
  same four patterns the mechanics default to, so the composed value and the fallback
  coincide. Consumer entries must declare the FULL option object: an `extras` record
  replaces the whole rule key.

## When to use it

- Every app with a composition root under `src/`: the entry stays a wiring surface, and the
  findings are the extraction checklist while decomposing a legacy boot file.
- Monorepos with several apps: the default globs match each app's entries at once.

## When not to use it

- Files that legitimately implement (standalone scripts, generated bootstraps): keep them
  out of `patterns`, since the rule polices the composition-root contract.
- Projects without a composition root: with no matching file the rule stays inert, so
  enabling it buys nothing.

## References

- Related: `agentsctl/no-loose-declarations` (constants and types live in the dedicated
  family files) and `agentsctl/max-definitions-per-file` (caps the module-scope surface).
- Section: `src/sections/discipline-sections.ts` (`entryRules`).
- Mechanics: `src/utils/declarations/entry.ts` (the guard in `entry-guard.ts`, the defaults
  in `entry-defaults.ts`, the UPPER_SNAKE shape in `entry-constants.ts`).
