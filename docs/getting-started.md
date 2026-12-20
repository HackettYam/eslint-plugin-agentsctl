# Getting started

Install the package inside its consuming workspace and wire the plugin into a flat config.
  Requirements: `node >= 24`, `eslint >= 9 < 11`, and TypeScript config files loaded by
  ESLint — that is what consumes the TypeScript sources of the package through jiti.

## 1. Install

The package ships TypeScript sources and is consumed in-workspace (linked by the
  `workspace:*` protocol, not through a registry release):

```json
{
  "devDependencies": {
    "@agentsctl/eslint-plugin": "workspace:*"
  }
}
```

Then install the peer plugins with the SAME versions the workspace already resolves. Plugin
  identity is by realpath: a duplicated store copy of the same vendor plugin makes flat
  config reject the redefinition (`Cannot redefine plugin "<name>"`).

```sh
pnpm add -D @stylistic/eslint-plugin eslint-plugin-code-complete \
  eslint-plugin-de-morgan eslint-plugin-functional eslint-plugin-import-x \
  eslint-plugin-jsdoc eslint-plugin-math eslint-plugin-perfectionist \
  eslint-plugin-promise eslint-plugin-regexp
```

## 2. Wire the rules (small config)

The smallest useful flat config registers the plugin over a scope and selects a few rules:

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

## 3. Prefer the factory (scope blocks)

For scope-shaped contracts, `appBlock` replaces the manual block: it resolves the TypeScript
  project at the workspace root, registers globals and merges the option records:

```ts
import { appBlock } from '@agentsctl/eslint-plugin'

export default [
  appBlock(['src/**/*.{ts,tsx}'], {
    parser: 'projectService',
    preset: {},
  }),
]
```

Without a composed `preset` the block contributes only parser, resolver and globals; spread
  record sections into `preset` to bring the contracts in (see `configuration.md`).

## 4. Run

```sh
pnpm exec eslint src --max-warnings=0
```

From here: `configuration.md` for the full option surface, `rules.md` to pick rules,
  `examples.md` for composed presets and `guides.md` for adoption recipes.
