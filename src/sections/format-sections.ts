/**
 * Groups format and import hygiene sections — one section is one named theme. Sibling of
 *  `rule-sections.ts` (barrel): the themes physically live here and the full surface is
 *  re-exported under the original import path for `platform-preset.ts` and the `vite.config.ts`
 *  bridge. Covers the `@stylistic` base format, import order, local value alignment and the JSX
 *  layout.
 * @file format-sections.ts
 */

import type { Linter } from 'eslint'

/**
 * Enforces import hygiene: grouping, order and declared dependencies. The
 *  acyclicity of the graph is NOT here: `import-x/no-cycle` resolves the
 *  module graph per FILE (`--stats`: 0.6–3.8 s), which turns every single-file
 *  pass (the editor language server) into a graph walk — the contract runs as
 *  a SECOND chained pass (`eslint-cycle.config.ts`, markdownlint precedent:
 *  two passes, one gate), and the gate keeps the full surface.
 *
 * Cases (nested arrays are one merged group, with a blank line between
 *  groups):
 *   1. packages — builtins (node:fs) plus external npm (@tanstack,
 *      react).
 *   2. exterior — ../ imports that leave the file's directory (parent).
 *   3. interior — ./ imports from the same directory (sibling/index).
 */
export const importHygieneRules: Linter.RulesRecord = {
  'import-x/first': 'error',
  'import-x/no-duplicates': ['error', { 'prefer-inline': true }],
  'import-x/no-extraneous-dependencies': [
    'error',
    { devDependencies: true, peerDependencies: true },
  ],
  'import-x/order': [
    'error',
    {
      'alphabetize': { caseInsensitive: true, order: 'asc' },
      'groups': [
        ['builtin', 'external'],
        'parent',
        ['sibling', 'index'],
      ],
      'newlines-between': 'always',
    },
  ],
}

/**
 * Defines the base format — everything through `@stylistic` (a
 *  single platform definition).
 */
export const formatRules: Linter.RulesRecord = {
  '@stylistic/brace-style': [
    'error',
    '1tbs',
    { allowSingleLine: false },
  ],
  '@stylistic/comma-dangle': ['error', 'always-multiline'],

  /**
   * Keeps the arrow body (implicit return) on the operator line or
   *  wrapped in multiline parentheses (`=> (\n body\n )`), never opened
   *  on the next line without wrapping (`=>\n body`).
   */
  '@stylistic/implicit-arrow-linebreak': ['error', 'beside'],
  '@stylistic/indent': ['error', 2],

  /**
   * Caps code lines at 100 columns. Lines containing strings, template
   *  literals, regex literals and URLs are exempt — indivisible content
   *  (texts, domains, patterns) that cannot be split without changing
   *  the value, while the code around it still wraps.
   */
  '@stylistic/max-len': [
    'error',
    {
      code: 100,
      ignoreRegExpLiterals: true,
      ignoreStrings: true,
      ignoreTemplateLiterals: true,
      ignoreUrls: true,
    },
  ],

  /**
   * Cleans pure-whitespace lines and trailing spaces: the wrap fixers
   *  insert `\n` and can leave them behind, so native fixable cleanup
   *  applies.
   */
  '@stylistic/no-multiple-empty-lines': ['error', { max: 1 }],
  '@stylistic/no-trailing-spaces': 'error',
  '@stylistic/quotes': [
    'error',
    'single',
    { avoidEscape: true },
  ],

  /**
   * Bans semicolons outright (in-house ASI style — pure ESM NodeNext
   *  source does not carry them, and native `semi-spacing`/`semi-style`
   *  do not apply, only the terminator).
   */
  '@stylistic/semi': ['error', 'never'],
}

/**
 * Aligns values (local `agentsctl` rule): the string value starts
 *  on the key line (`message: 'v'`) or on the declarator line
 *  (`const bar = 'v'`), never split away from its name.
 */
export const layoutRules: Linter.RulesRecord = {
  /**
   * Separates the trailing block return (local): the `return` that
   *  closes a block is separated from the preceding code by a blank
   *  line, so the closing statement does not stick to the last
   *  statement. Fixable.
   */
  'agentsctl/blank-line-before-return': 'error',

  /**
   * Keeps block comments on their own line (local): the doc comment
   *  never shares a line with code — neither glued to the statement it
   *  documents (the doc-glued-to-import case) nor after code on the same
   *  line. It sits above the declaration, on its own line. Fixable.
   */
  'agentsctl/block-comment-own-line': 'error',
  'agentsctl/no-value-linebreak': 'error',
}

/**
 * Separates local JSX siblings: sibling components (PascalCase or
 *  `<UI.X />`) get a blank line between them, so the `.tsx`
 *  composition reads in blocks. A component next to a DOM tag is also
 *  separated once it is already stacked, inline composition is
 *  respected and DOM+DOM pairs stay out. Fixable. The `@stylistic`
 *  JSX layout (props, closings, expressions, quotes and fragments)
 *  lives in `stylisticJsxRules`.
 */
export const jsxRules: Linter.RulesRecord = {
  'agentsctl/component-space-between': 'error',
  'agentsctl/no-map-render': 'error',
}

/**
 * Enforces the module-graph contract of the SECOND pass
 *  (`eslint-cycle.config.ts`): the import graph stays acyclic (dynamic
 *  imports included, externals exempt), and the resolver settings of the
 *  per-scope pass entries keep only the resolution surface — the graph walk
 *  does NOT need `parserServices`, so the entry parser stays syntactic
 *  (`tseslint.parser` without a project). `import-x/no-cycle` resolves the
 *  graph per file (0.6–3.8 s single-file cost): out of the per-file pass into
 *  a chained gate segment that runs ONCE per lint (`--stats` motivation in
 *  `importHygieneRules`).
 */
export const moduleGraphRules: Linter.RulesRecord = {
  'import-x/no-cycle': ['error', { allowUnsafeDynamicCyclicDependency: false }],
}
