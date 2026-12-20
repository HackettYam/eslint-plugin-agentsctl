/**
 * eslint-mdlint.config.ts — `@agentsctl/eslint-plugin` markdownlint second pass (ESLint
 *  entry).
 *
 * TWO PASSES, ONE GATE: the markdownlint rules are silent under the `markdown/gfm` language
 *  block of `eslint.config.ts` — every rule visits `Program()` through the plugin's own shell
 *  parser — so the style contract runs as a SEPARATE ESLint pass (this file, plugin parser)
 *  with the rule record pinned in `src/sections/markdownlint-sections.ts`. The `lint` script
 *  chains both passes with `&&`.
 * @file eslint-mdlint.config.ts
 */

import { defineConfig } from 'eslint/config'
import markdownlint from 'eslint-plugin-markdownlint'
import markdownlintParser from 'eslint-plugin-markdownlint/parser.js'

import { markdownlintRules } from './src/sections/index.js'

export default defineConfig(
  { ignores: [
    '**/.data/**',
    '**/coverage/**',
    '**/dist/**',
    'node_modules/**',
  ] },
  {
    files: ['*.md', 'docs/**/*.md'],
    languageOptions: { parser: markdownlintParser },
    plugins: { markdownlint },
    rules: markdownlintRules,
  },
)
