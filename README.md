# @agentsctl/eslint-plugin

House ESLint plugin + composition kit: 47 custom `agentsctl/*` rules (AST-only, no dependency
  beyond the ESLint API), the rule-family utils they are built on, the generic rule-record
  sections of the vendor plugin contracts, the per-context globals and the `appBlock`
  factory — the one mechanism that applies rule scopes in flat config.

## Why

A serious flat-config contract outgrows a single `eslint.config.ts`: rules come with their
  own utils families, options want declarative sections instead of hand-copied rule maps, and
  secondary engines (an Oxlint bridge, for example) need the same rule ids and the same
  sources. This package separates both halves:

- The RULES half: `agentsctl/*` rules and their utils — composition-agnostic, no paths, no
  repo assumptions.
- The CONFIG half: rule-record sections (vendor contracts), globals and the `appBlock`
  factory that composes parser, globals, resolver, plugins and `{ preset, extras }` per
  scope.

## Features

- 47 AST rules covering composition hygiene, React view discipline, test contract guards,
  frontend routes, JSDoc quality, language bans (English-only comments and strings), and
  structural limits (`max-file-lines`, `max-definitions-per-file`, ...).
- `src/sections/**` record contracts for the vendor plugins (`@stylistic`, `promise`,
  `regexp`, `math`, `code-complete`, `de-morgan`, `functional`, `jsdoc`, `jsx-a11y`,
  `no-unsanitized`, `compat`, `css-modules`, ...) — records only; plugin registration stays
  with the block builders.
- `appBlock(files, options)`: one flat-config block per scope, choosing between a code block
  (projectService or a custom parserOptions plus the `import-x` resolver), a dialect block
  (a `language` with its `languageOptions`, mutually exclusive with parser) and a pure
  overlay.
- `TYPE_AWARE_RULE_IDS`: the rule ids that need parser services, exported for secondary
  engines that cannot run type-aware rules.
- TS-native: the package ships TypeScript sources; ESLint consumes them through jiti.

## Install

```sh
pnpm add -D @agentsctl/eslint-plugin
```

Requirements: `node >= 24`, `eslint >= 9 < 11`, plus the plugin family listed in
  `peerDependencies` (install the same versions your workspace already resolves — plugin
  identity is by realpath, a duplicated store copy makes flat config reject the plugin).

```sh
pnpm install @stylistic/eslint-plugin eslint-plugin-code-complete \
  eslint-plugin-de-morgan eslint-plugin-functional eslint-plugin-import-x \
  eslint-plugin-jsdoc eslint-plugin-math eslint-plugin-perfectionist \
  eslint-plugin-promise eslint-plugin-regexp
```

Note: `eslint-plugin-jsdoc` and the vendor records above depend on your ESLint version;
  `@eslint/js`, `@eslint/markdown`, `@eslint/css`, `eslint-plugin-compat`,
  `eslint-plugin-no-unsanitized`, `eslint-plugin-react-hooks` and the dialect language
  packages (`markdown`, `css`) belong to the CONSUMER config, not to this package's peers.

## Quickstart

```ts
import { agentsctlLocalPlugin } from '@agentsctl/eslint-plugin'

export default [
  {
    files: ['src/**/*.ts'],
    plugins: { agentsctl: agentsctlLocalPlugin },
    rules: {
      'agentsctl/file-header': 'error',
      'agentsctl/exports-footer': 'error',
      'agentsctl/max-definitions-per-file': ['error', 5],
    },
  },
]
```

With the factory (recommended for scope blocks):

```ts
import { appBlock, globalsByContext } from '@agentsctl/eslint-plugin'

export default [
  {
    ignores: ['dist/**', 'node_modules/**'],
  },
  appBlock(['src/**/*.{ts,tsx}'], {
    extras: {},
    parser: 'projectService',
    preset: {},
  }),
]
```

Sections compose as plain records into the `preset` argument of any block.

## Documentation

- `docs/getting-started.md` — install, first config, first run.
- `docs/configuration.md` — `appBlock` option surface, sections and globals.
- `docs/guides.md` — write a new rule, adopt the kit in a monorepo, bridge a secondary
  engine.
- `docs/examples.md` — composed flat-config examples.
- `docs/rules.md` — the 47-rule catalog with families.
- `docs/api.md` — the public export surface.
- `docs/ARCHITECTURE.md` — layers, data flow and testing contract.
- `AGENTS.md` — operating notes for coding agents.

## Status

The package validates itself with its own contract: `pnpm lint` runs three ESLint passes
  (main + markdownlint + module graph) over `eslint.config.ts` and the two second-pass
  entries, with the composed `housePreset` of its own sections — no preset imported from the
  host. Its scripts (`typecheck`, `lint`, `test`, `test:coverage`) are the verification
  surface, and the test-contract rules cover their own guard utils at exactly 100.
