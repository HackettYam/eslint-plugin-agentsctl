/**
 * `@stylistic` sections of the platform — one section equals one named theme. Family of
 *  `rule-sections.ts` (barrel): the themes physically live here and the complete surface is
 *  re-exported under the original import path for `platform-preset.ts` and the `vite.config.ts`
 *  bridge. HOUSE DECISION: `@stylistic/list-style` (v6) is the ONLY bracket and line break
 *  authority: single-line up to 2 items, multiline from 3 (arrays included), one item per line.
 *  That is why `object-curly-newline`, `array-*-newline` and `function-paren-newline` stay off:
 *  list-style covers them and avoids conflicting fixers. The requested array threshold
 *  (minItems 3) maps to `singleLine.maxItems: 2`, so 3+ items wrap.
 * @file stylistic-sections.ts
 */

import type { Linter } from 'eslint'

/** Spacing between tokens (native `@stylistic` fixers). */
export const stylisticSpacingRules: Linter.RulesRecord = {
  '@stylistic/arrow-spacing': ['error', { after: true, before: true }],
  '@stylistic/block-spacing': ['error', 'always'],
  '@stylistic/comma-spacing': ['error', { after: true, before: false }],
  '@stylistic/computed-property-spacing': ['error', 'never'],
  '@stylistic/function-call-spacing': ['error', 'never'],
  '@stylistic/keyword-spacing': ['error', { after: true, before: true }],
  '@stylistic/no-whitespace-before-property': 'error',
  '@stylistic/rest-spread-spacing': ['error', 'never'],
  '@stylistic/semi-spacing': ['error', { after: true, before: false }],
  '@stylistic/space-before-blocks': ['error', 'always'],
  '@stylistic/space-before-function-paren': [
    'error',
    {
      anonymous: 'always',
      asyncArrow: 'always',
      catch: 'always',
      named: 'never',
    },
  ],
  '@stylistic/space-in-parens': ['error', 'never'],
  '@stylistic/space-infix-ops': 'error',
  '@stylistic/space-unary-ops': ['error', { nonwords: false, words: true }],
  '@stylistic/switch-colon-spacing': ['error', { after: true, before: false }],
  '@stylistic/template-curly-spacing': ['error', 'never'],
  '@stylistic/template-tag-spacing': ['error', 'never'],
}

/**
 * Line break rules: bracket authority, plus multiline ternaries, chains
 *  and statements.
 */
export const stylisticLineBreakRules: Linter.RulesRecord = {
  '@stylistic/curly-newline': [
    'error',
    {
      consistent: true,
      minElements: 2,
      multiline: true,
    },
  ],

  /**
   * Brackets (objects, arrays, params, args, imports, types, generics):
   *  single-line up to 2 items; 3+ items go multiline with one item per
   *  line; the wrap of a single argument is respected. `list-style` is the
   *  stable name since `@stylistic` v6 and it also governs object brace
   *  spacing (`{ key: value }`).
   */
  '@stylistic/indent-binary-ops': ['error', 2],
  '@stylistic/linebreak-style': ['error', 'unix'],
  '@stylistic/list-style': [
    'error',
    {
      empty: 'never',
      multiLine: { minItems: 1 },
      singleLine: { maxItems: 2 },
    },
  ],

  /**
   * One statement per line: replaces the local `agentsctl/no-inline-return`
   *  rule (the inline `return` was one case). One-line bodies holding
   *  `return`/`throw`/`break`/`continue` stay out of the count, since
   *  `brace-style` and `nonblock-statement-body-position` already govern
   *  their layout.
   */
  '@stylistic/max-statements-per-line': [
    'error',
    {
      ignoredNodes: [
        'FunctionDeclaration',
        'BreakStatement',
        'ContinueStatement',
        'ReturnStatement',
        'ThrowStatement',
      ],
      max: 1,
    },
  ],
  '@stylistic/multiline-ternary': ['error', 'always-multiline'],
  '@stylistic/newline-per-chained-call': ['error', { ignoreChainWithDepth: 2 }],
  '@stylistic/one-var-declaration-per-line': ['error', 'initializations'],
  '@stylistic/padded-blocks': ['error', 'never'],
  /**
   * Blank lines between statements: declarators close with
   *  `return`/`throw`/`break`/`continue` separated from the previous code,
   *  and an export is not glued to the import block. Consecutive
   *  declarators stay exempt (explicit `any` default).
   */
  '@stylistic/padding-line-between-statements': [
    'error',
    {
      blankLine: 'always',
      next: [
        'return',
        'throw',
        'break',
        'continue',
      ],
      prev: ['const', 'let'],
    },
    {
      blankLine: 'always',
      next: 'export',
      prev: 'import',
    },
    {
      blankLine: 'any',
      next: ['const', 'let'],
      prev: ['const', 'let'],
    },
  ],
}

/** Punctuation and operators (single canonical form). */
export const stylisticPunctuationRules: Linter.RulesRecord = {
  '@stylistic/comma-style': ['error', 'last'],
  '@stylistic/dot-location': ['error', 'property'],
  '@stylistic/eol-last': ['error', 'always'],
  '@stylistic/generator-star-spacing': ['error', { after: false, before: true }],
  '@stylistic/new-parens': ['error', 'always'],
  '@stylistic/no-extra-semi': 'error',
  '@stylistic/no-floating-decimal': 'error',
  '@stylistic/no-mixed-operators': 'error',
  '@stylistic/no-mixed-spaces-and-tabs': 'error',
  '@stylistic/no-tabs': 'error',
  '@stylistic/nonblock-statement-body-position': [
    'error',
    'beside',
    { overrides: { while: 'below' } },
  ],
  '@stylistic/quote-props': ['error', 'consistent-as-needed'],
  '@stylistic/wrap-iife': ['error', 'outside'],
  '@stylistic/wrap-regex': 'error',
  '@stylistic/yield-star-spacing': ['error', { after: false, before: true }],
}

/** Comentarios: posición, separación y estilo multilinea. */
export const stylisticCommentRules: Linter.RulesRecord = {
  '@stylistic/line-comment-position': ['error', 'above'],
  /**
   * Blank line before every block comment: a doc comment stops being glued
   *  to unrelated code. Comments at the start of a block, object, array,
   *  class, enum, interface, module or type are already separated by the
   *  bracket itself and stay exempt, and those mentioning `export` are
   *  ignored. `after*` and `beforeLineComment` stay off so the doc comment
   *  remains glued to its declaration.
   */
  '@stylistic/lines-around-comment': [
    'error',
    {
      allowArrayStart: true,
      allowBlockStart: true,
      allowClassStart: true,
      allowEnumStart: true,
      allowInterfaceStart: true,
      allowModuleStart: true,
      allowObjectStart: true,
      allowTypeStart: true,
      ignorePattern: 'export',
    },
  ],
  '@stylistic/lines-between-class-members': ['error', 'always'],
  '@stylistic/multiline-comment-style': ['error', 'starred-block'],
  '@stylistic/spaced-comment': [
    'error',
    'always',
    {
      block: {
        balanced: true,
        exceptions: ['*'],
        markers: ['*'],
      },
      line: { exceptions: ['-', '+'], markers: ['/'] },
    },
  ],
}

/**
 * TS types: member delimiters and annotation, named tuple and generic
 *  spacing. Type literals use commas (like objects) and a trailing comma
 *  when multiline; `interface` does not apply because the contract
 *  requires `type`, but the convention is kept in case a scope enables
 *  it.
 */
export const stylisticTypeRules: Linter.RulesRecord = {
  '@stylistic/member-delimiter-style': [
    'error',
    {
      multiline: { delimiter: 'none', requireLast: true },
      multilineDetection: 'brackets',
      overrides: {
        typeLiteral: {
          multiline: { delimiter: 'comma', requireLast: true },
          singleline: { delimiter: 'comma', requireLast: false },
        },
      },
      singleline: { delimiter: 'semi', requireLast: false },
    },
  ],
  '@stylistic/type-annotation-spacing': [
    'error',
    {
      after: true,
      before: false,
    },
  ],
  '@stylistic/type-generic-spacing': 'error',
  '@stylistic/type-named-tuple-spacing': 'error',
}
