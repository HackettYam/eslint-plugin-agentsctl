/**
 * Build the per-scope rule BLOCK forms of the `app-block` family: the dialect entry
 *  (`language` + `languageOptions`, markdown), the pure overlay (rules, plugins and settings
 *  only) and the code entry (projectService or custom parserOptions, globals, resolver). The
 *  `appBlock` factory composes them by option shape; this module holds the block builders,
 *  while the vendor plugin registration lives in `app-block-plugins.ts`.
 * @file app-block-entries.ts
 */

import type { Linter } from 'eslint'
import path from 'node:path'

import { globalsByContext } from '../globals.js'
import { isUndefined } from '../utils/predicates.js'
import { REPO_ROOT } from '../utils/repo-paths.js'

import { usesProjectServiceAlias, type AppBlockOptions } from './app-block-options.js'
import { pluginScope } from './app-block-plugins.js'

/**
 * Merge the shared preset with the scope's declared extras into the block
 *  rule record: `preset` fully, then `extras` over it.
 * @param options The option surface declared by the scope block.
 * @returns The flattened rule record for the scope.
 */
const ruleScope = (options: AppBlockOptions): Linter.RulesRecord => {
  return {
    ...options.preset,
    ...(options.extras ?? {}),
  }
}

/**
 * Build the dialect block for a non-code language (markdown): a `language`
 *  with its own `languageOptions` and no parser — the parser and the
 *  language are mutually exclusive because the language plugin owns the
 *  whole `languageOptions` surface.
 * @param files The file scope patterns the block applies to.
 * @param options The option surface declared by the scope block.
 * @returns The flat-config dialect block.
 */
export const dialectBlock = (files: string[], options: AppBlockOptions): Linter.Config => {
  const { language: dialectLanguage } = options
  const withoutDialect = dialectLanguage === undefined
  const withScopeParser = options.parser !== undefined
  if (withoutDialect || withScopeParser) {
    throw new Error(
      'appBlock: `language` and `parser` are mutually exclusive — a dialect block is configured through `language` plus `languageOptions`, never a parser.',
    )
  }

  return {
    files,
    language: dialectLanguage,
    languageOptions: options.languageOptions ?? {},
    plugins: pluginScope(options),
    rules: ruleScope(options),
    ...(isUndefined(options.settings) ? {} : { settings: options.settings }),
  }
}

/**
 * Build the pure scope overlay: rules, plugins and settings only — no
 *  `languageOptions`, so parser and settings inherit from the parent
 *  flat-config entry.
 * @param files The file scope patterns the block applies to.
 * @param options The option surface declared by the scope block.
 * @returns The flat-config overlay block.
 */
export const overlayBlock = (files: string[], options: AppBlockOptions): Linter.Config => {
  return {
    files,
    plugins: pluginScope(options),
    rules: ruleScope(options),
    ...(isUndefined(options.settings) ? {} : { settings: options.settings }),
  }
}

/**
 * Build the code scope block: projectService or custom parserOptions with
 *  `tsconfigRootDir` fixed at the repo root, globals, the TypeScript
 *  `import-x` resolver and the full settings surface.
 * @param files The file scope patterns the block applies to.
 * @param options The option surface declared by the scope block.
 * @returns The flat-config code block.
 */
export const codeBlock = (files: string[], options: AppBlockOptions): Linter.Config => {
  /*
   * `tsconfigRootDir` is always the repo root of the consuming workspace
   *  (`REPO_ROOT` resolves through the workspace marker walk-up).
   */
  const tsconfigRootDir = REPO_ROOT

  return {
    files,
    languageOptions: {
      globals: options.globals ?? globalsByContext.shared,
      parserOptions: (
        usesProjectServiceAlias(options.parser)
          ? { projectService: true, tsconfigRootDir }
          : {
            ...options.parser,
            tsconfigRootDir,
          }
      ),
    },
    plugins: pluginScope(options),
    rules: ruleScope(options),
    settings: {
      ...(options.settings ?? {}),
      'import-x/resolver': {
        typescript: {
          alwaysTryTypes: true,
          project: options.project ?? path.join(REPO_ROOT, 'tsconfig.json'),
        },
      },
    },
  }
}
