/**
 * Groups legibility sections — one section is one named theme. Sibling of `rule-sections.ts`
 *  (barrel): the themes physically live here and the full surface is re-exported under the
 *  original import path for `platform-preset.ts` and the `vite.config.ts` bridge. Consistent
 *  spacing and line breaking (@stylistic) plus declarative alphabetical order (perfectionist).
 * @file legibility-sections.ts
 */

import type { Linter } from 'eslint'

/**
 * Sorts props, keys and members alphabetically through
 *  perfectionist.
 */
export const sortRules: Linter.RulesRecord = {
  'perfectionist/sort-enums': ['error', {
    ignoreCase: true,
    order: 'asc',
    type: 'alphabetical',
  }],
  'perfectionist/sort-interfaces': ['error', {
    ignoreCase: true,
    order: 'asc',
    type: 'alphabetical',
  }],
  'perfectionist/sort-jsx-props': ['error', {
    ignoreCase: true,
    order: 'asc',
    type: 'alphabetical',
  }],
  'perfectionist/sort-object-types': ['error', {
    ignoreCase: true,
    order: 'asc',
    type: 'alphabetical',
  }],
  'perfectionist/sort-objects': ['error', {
    ignoreCase: true,
    order: 'asc',
    type: 'alphabetical',
  }],
}

/**
 * Tidies crowded code: consistent spacing and line breaking (native
 *  fixers). Structural bracket, parenthesis and brace spacing plus
 *  line breaks live in `stylistic-sections.ts` (list-style authority),
 *  so only operator legibility remains here.
 */
export const legibilityRules: Linter.RulesRecord = {
  '@stylistic/arrow-parens': ['error', 'always'],
  '@stylistic/key-spacing': ['error', { afterColon: true, beforeColon: false }],
  '@stylistic/no-multi-spaces': 'error',

  /**
   * Starts operators at the beginning of the line when the value
   *  splits: unions and logical operators are read from the operator,
   *  not from the end of the previous line. `=` cannot split before or
   *  after.
   */
  '@stylistic/operator-linebreak': [
    'error',
    'before',
    { overrides: { '=': 'none' } },
  ],
}
