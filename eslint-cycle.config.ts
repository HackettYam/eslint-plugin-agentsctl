/**
 * eslint-cycle.config.ts — `@agentsctl/eslint-plugin` module-graph second pass (ESLint entry).
 *
 * TWO PASSES, ONE GATE: `import-x/no-cycle` walks the resolved module graph for every linted
 *  file, so the rule lives OUT of the per-file composition (`importHygieneRules`) and runs as
 *  a SEPARATE chained pass. The parser here is syntactic (`tseslint.parser` without a
 *  project): the graph walk needs the RESOLVER, not the `parserServices`, so no TypeScript
 *  program ever builds for this pass.
 * @file eslint-cycle.config.ts
 */

import { defineConfig } from 'eslint/config'
import importX from 'eslint-plugin-import-x'
import path from 'node:path'
import tseslint from 'typescript-eslint'

import { moduleGraphRules } from './src/sections/index.js'

/** The TypeScript project of this package, absolute so the cwd of the run never matters. */
const packageTsconfig = path.resolve(import.meta.dirname, 'tsconfig.json')

export default defineConfig(
  { ignores: [
    '**/.data/**',
    '**/coverage/**',
    '**/dist/**',
    'node_modules/**',
  ] },
  {
    files: [
      '__tests__/**/*.ts',
      'eslint-cycle.config.ts',
      'eslint-mdlint.config.ts',
      'eslint.config.ts',
      'src/**/*.ts',
      'vitest.config.ts',
    ],
    languageOptions: { parser: tseslint.parser },
    plugins: { 'import-x': importX },
    rules: moduleGraphRules,
    settings: {
      'import-x/resolver': {
        typescript: {
          alwaysTryTypes: true,
          project: packageTsconfig,
        },
      },
    },
  },
)
