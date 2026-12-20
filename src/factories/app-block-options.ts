/**
 * Describe the `appBlock` option surface (`app-block-options`): the declarative shape of one
 *  rule block — scope parser (the `'projectService'` alias or custom parserOptions), shared
 *  preset, justified extras, plugins and globals. This family composes with
 *  `factories/app-block.ts` (the `appBlock` factory) and `factories/app-block-entries.ts`
 *  (the block builders).
 * @file app-block-options.ts
 */

import type { ESLint, Linter } from 'eslint'

import type { ContextGlobals } from '../globals.js'

/**
 * Choose the parser for one scope: either the `'projectService'` alias or a custom `parserOptions`
 *  record handed to the parser.
 */
export type AppBlockParser = 'projectService' | Record<string, unknown>

export type AppBlockOptions = {
  /** Hold the rules this scope intentionally deviates on, merged over the shared preset. */
  extras?: Linter.RulesRecord,

  /** Supply the globals visible inside this scope; defaults to the shared browser plus node set. */
  globals?: ContextGlobals,

  /**
   * Declare the language of a dialect scope (`markdown/gfm`), mutually
   *  exclusive with `parser`: the language plugin owns the whole
   *  `languageOptions` surface. ABSENT → JS/TS scope (default `js/js`).
   */
  language?: string,

  /**
   * Configure the declared language's options (`frontmatter`, `math` for
   *  markdown). Loosely typed here — each language plugin declares its own
   *  option shape (`MarkdownLanguageOptions`); the block casts once, at the
   *  emission point, mirroring the scoped `react-hooks` cast.
   */
  languageOptions?: Linter.LanguageOptions,

  /**
   * Alias 'projectService' o parserOptions custom (tsconfigRootDir añadido).
   *  AUSENTE → overlay puro (solo rules, sin languageOptions/settings).
   */
  parser?: AppBlockParser,

  /** Register additional ESLint plugins for the block, such as `react-hooks`. */
  plugins?: Record<string, ESLint.Plugin>,

  /** Carry the shared `platformPreset` rule map every block starts from. */
  preset: Linter.RulesRecord,

  /**
   * Point the `import-x` resolver at the TypeScript project for this block; defaults to the
   *  repository root tsconfig.
   */
  project?: string,

  /**
   * Configure per-plugin settings for the scope (`compat`, `css-modules`), merged with the resolver
   *  settings.
   */
  settings?: Linter.Config['settings'],
}

/**
 * Check whether a parser option is the `'projectService'` alias rather than a custom parserOptions
 *  record.
 * @param parser Parser selection declared by the scope block, either the alias string or a custom
 *  options record.
 * @returns True when the parser equals the `'projectService'` alias, narrowing its type to that
 *  literal.
 */
export const usesProjectServiceAlias = (
  parser: AppBlockParser | undefined,
): parser is 'projectService' => parser === 'projectService'
