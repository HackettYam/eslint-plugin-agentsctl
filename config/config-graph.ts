/**
 * config-graph.ts — the full self-validation composition of the package, moved beside the
 *  thin `eslint.config.ts` loader so it can be PRE-BUNDLED: the build script
 *  (`config/config-bundle.mjs`) bundles this graph into `dist/config-bundle.mjs`, and the
 *  loader imports that bundle natively when its freshness manifest is up to date — one
 *  module instead of the ~440-module jiti walk. The graph itself stays the single source:
 *  the package validates ITSELF with its own contract (the composed `housePreset` of its
 *  sections, its local rules and the vendor base presets — nothing imported from the host
 *  composition). The blocks are built ONLY via `appBlock` (guard:
 *  `agentsctl/no-inline-rules`); the per-scope exceptions live in `src/presets.ts` (config
 *  extras, rules-directory purity, test overlay) and the product-scope values in the
 *  dedicated `config/eslint-product-extras.ts`. The markdown dialect and the two second
 *  passes (`eslint-mdlint.config.ts`, `eslint-cycle.config.ts`) live beside this file and
 *  are linted by it.
 * @file config-graph.ts
 */

import js from '@eslint/js'
import markdown from '@eslint/markdown'
import type { Linter } from 'eslint'
import { defineConfig } from 'eslint/config'
import importX from 'eslint-plugin-import-x'
import path from 'node:path'
import tseslint from 'typescript-eslint'

import { appBlock } from '../src/factories/app-block.js'
import { globalsByContext } from '../src/globals.js'
import {
  configExtras,
  housePreset,
  rulesDirExtras,
  testOverlayExtras,
} from '../src/presets.js'
import { markdownRules } from '../src/sections/index.js'
import { isUndefined } from '../src/utils/predicates.js'

import { productExtras } from './eslint-product-extras.js'

/** Code `files` scope for the vendor base presets; the markdown dialect owns its own language. */
const codeFiles = ['**/*.{js,mjs,cjs,jsx,ts,tsx,mts,cts}']

/** The TypeScript project of this package, absolute so the cwd of the run never matters. */
const packageTsconfig = path.resolve(import.meta.dirname, 'tsconfig.json')

/**
 * Base vendor presets scoped to the code files: an entry with its own `files` keeps it (the
 *  TS overlay disables the core rules for TS files only); every unscoped entry receives the
 *  code scope.
 */
const basePresets: Linter.Config[] = [
  js.configs.recommended,
  ...tseslint.configs.recommendedTypeChecked,
  importX.flatConfigs.typescript,
].map((entry: Linter.Config): Linter.Config => {
  return isUndefined(entry.files) ? { ...entry, files: codeFiles } : entry
})

export default defineConfig(

  /* ---- Ignores + base presets (vendor, code-scoped) ---- */
  {
    ignores: [
      '**/.data/**',
      '**/coverage/**',
      '**/dist/**',
      'node_modules/**',
    ],
  },

  ...basePresets,

  /*
   * Product code (src/rules + src/utils — the rule semantics and their helpers) under the
   *  FULL house preset with NO composition exception: the same strictness the host scopes
   *  apply to their product code. The product values declare the vendored predicate family
   *  (its own exemption and barrel entry).
   */
  appBlock(['src/rules/**/*.ts', 'src/utils/**/*.ts'], {
    extras: productExtras,
    globals: globalsByContext.node,
    parser: 'projectService',
    preset: housePreset,
    project: packageTsconfig,
  }),

  /*
   * Rules directory purity (src/rules/**): only the rule module — domain helpers live in
   *  utils/ (`rulesDirExtras` → agentsctl/rules-dir-purity, decoupled from the composition
   *  extras).
   */
  appBlock(['src/rules/**/*.ts'], {
    extras: rulesDirExtras,
    globals: globalsByContext.node,
    parser: 'projectService',
    preset: housePreset,
    project: packageTsconfig,
  }),

  /*
   * Composition and config family (sections, presets, factories, the assembly modules and
   *  the package config files) with the `configExtras` exceptions: the block is
   *  declarative — rule names, globs, selectors, thresholds and rule records ARE the
   *  contract — and the factory layer registers third-party plugins whose silencing casts
   *  are typing gaps the tooling encapsulates.
   */
  appBlock(
    [
      'config/bundle-build.ts',
      'config/bundle-graph.ts',
      'config/config-graph.ts',
      'config/eslint-product-extras.ts',
      'eslint-cycle.config.ts',
      'eslint-mdlint.config.ts',
      'eslint.config.ts',
      'src/factories/**/*.ts',
      'src/globals.ts',
      'src/index.ts',
      'src/plugin.ts',
      'src/presets.ts',
      'src/sections/**/*.ts',
      'src/type-aware.ts',
      'vitest.config.ts',
    ],
    {
      extras: configExtras,
      globals: globalsByContext.node,
      parser: 'projectService',
      preset: housePreset,
      project: packageTsconfig,
    },
  ),

  /* ---- Test and fixture overlay (relaxed limits; the rest of the preset keeps applying) ---- */
  appBlock(['__tests__/**/*.{ts,tsx}'], {
    extras: testOverlayExtras,
    globals: globalsByContext.node,
    parser: 'projectService',
    preset: housePreset,
    project: packageTsconfig,
  }),

  /*
   * Markdown dialect (GFM + YAML frontmatter): the package documentation (README, AGENTS and
   *  docs/**). NO processor: code blocks stay under the TS scopes; prose under the markdown
   *  rules.
   */
  appBlock(['*.md', 'docs/**/*.md'], {
    extras: markdownRules,
    language: 'markdown/gfm',
    languageOptions: { frontmatter: 'yaml' },
    plugins: { markdown },
    preset: {},
  }),
)
