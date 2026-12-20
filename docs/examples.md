# Examples

Composed flat-config examples over the package surface. An `eslint.config.ts` loaded
  through jiti can import the package by name; a config file that a bundler loads should use
  a relative specifier into the package sources (`packages/eslint-plugin/src/index.ts`),
  because bundle-loaded configs externalize workspace links.

## Minimal code scope

```ts
import { appBlock, typeSafetyRules } from '@agentsctl/eslint-plugin'

export default [
  appBlock(['src/**/*.ts'], {
    parser: 'projectService',
    preset: typeSafetyRules,
  }),
]
```

## Frontend scope with vendor contracts and a test overlay

```ts
import jsxA11y from 'eslint-plugin-jsx-a11y'
import {
  a11yRules,
  appBlock,
  compatRules,
  cssModulesRules,
  deMorganRules,
  globalsByContext,
  jsxRules,
  stylisticJsxRules,
  typeSafetyRules,
} from '@agentsctl/eslint-plugin'

const frontendPreset = {
  ...a11yRules,
  ...compatRules,
  ...cssModulesRules,
  ...deMorganRules,
  ...jsxRules,
  ...stylisticJsxRules,
  ...typeSafetyRules,
}

export default [
  appBlock(['src/**/*.{ts,tsx}'], {
    globals: globalsByContext.shared,
    parser: 'projectService',
    plugins: {
      'jsx-a11y': jsxA11y,
    },
    preset: frontendPreset,
    settings: {
      browsers: ['chrome >= 111', 'edge >= 111', 'firefox >= 111', 'safari >= 16.4'],
      'css-modules': { basePath: '/absolute/path/to/src' },
    },
  }),
  appBlock(['src/**/*.test.{ts,tsx}', 'src/**/__tests__/**'], {
    extras: {
      'agentsctl/no-magic-string': 'off',
    },
    preset: frontendPreset,
  }),
]
```

The second block is an overlay: it carries no parser and inherits the settings of the entry
  it refines, while `extras` switches the scope-specific rules off.

## Markdown dialect scope

```ts
import markdown from '@eslint/markdown'
import { appBlock, markdownRules } from '@agentsctl/eslint-plugin'

export default [
  appBlock(['docs/**/*.md'], {
    language: 'markdown/gfm',
    languageOptions: { frontmatter: 'yaml' },
    plugins: { markdown },
    preset: markdownRules,
  }),
]
```

The dialect block and the parser are mutually exclusive: a dialect scope pins a `language`,
  not a value parser.

## Test contract in the consumer

```ts
import { appBlock, testContractRules } from '@agentsctl/eslint-plugin'

export default [
  appBlock(['**/*.test.ts', '**/__tests__/**'], {
    extras: {
      'max-lines': ['error', { max: 500, skipBlankLines: true, skipComments: true }],
    },
    parser: 'projectService',
    preset: testContractRules,
  }),
]
```

The test-contract rules keep consumers honest the same way they keep this package honest:
  no skipped cases, colocated suites, declared coverage thresholds and inline speed budgets.
