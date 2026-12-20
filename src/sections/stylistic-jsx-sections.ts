/**
 * `@stylistic` JSX sections — one section equals one named theme. Family of `rule-sections.ts`
 *  (barrel): the preset composes `stylisticJsxRules` and the `vite.config.ts` bridge mirrors it
 *  programmatically. HOUSE: JSX layout is canonical and variant-free — text ALWAYS inside an
 *  expression (`{'copy'}`), one expression per line (single-child inline exempt), props aligned
 *  at 2 and at most 2 per line when single-line or 1 when multiline, tag closing aligned to the
 *  opening line, double quotes, booleans and fragments in short form, and PascalCase components
 *  (`motion.div`-style namespaces allowed). `jsx-shorthand-boolean` and
 *  `jsx-shorthand-fragment` require `@stylistic` v6 (they do not exist in v5).
 * @file stylistic-jsx-sections.ts
 */

import type { Linter } from 'eslint'

/** Canonical JSX layout (tags, props, expressions and fragments). */
export const stylisticJsxRules: Linter.RulesRecord = {
  /**
   * Text and element children on separate lines keep their spacing: the
   *  line break between text and an element is not an implicit separator.
   */
  '@stylistic/jsx-child-element-spacing': 'error',
  '@stylistic/jsx-closing-bracket-location': ['error', 'line-aligned'],
  '@stylistic/jsx-closing-tag-location': ['error', 'line-aligned'],

  /**
   * Props without unnecessary braces; EVERY text child inside an expression
   *  (the literal string is wrapped in `{'...'}`); elements used as a prop
   *  value always in braces (`prop={<X />}`).
   */
  '@stylistic/jsx-curly-brace-presence': [
    'error',
    {
      children: 'always',
      propElementValues: 'always',
      props: 'never',
    },
  ],

  /** Multiline JSX expression: braces and content on consistent lines. */
  '@stylistic/jsx-curly-newline': 'error',

  /**
   * Spaces inside expression braces (`{ value }`), while object literals
   *  stay compact (`{key: value}`) so they do not collide with the preset
   *  object layout.
   */
  '@stylistic/jsx-curly-spacing': [
    'error',
    {
      spacing: { objectLiterals: 'never' },
      when: 'always',
    },
  ],
  '@stylistic/jsx-equals-spacing': ['error', 'never'],

  /** Multiline tag → first prop on its own line. */
  '@stylistic/jsx-first-prop-new-line': ['error', 'multiline'],

  /** Multiline JSX used as a call argument starts on its own line. */
  '@stylistic/jsx-function-call-newline': ['error', 'multiline'],

  /**
   * Props indented 2 spaces (the line-aligned close stays in the tag
   *  column).
   */
  '@stylistic/jsx-indent-props': ['error', 2],

  /** Single-line: up to 2 props; multiline: exactly 1 per line. */
  '@stylistic/jsx-max-props-per-line': [
    'error',
    { maximum: { multi: 1, single: 2 } },
  ],

  /**
   * Blank lines between JSX siblings: multiline elements open a block
   *  (with a blank line in between) and single-line ones stay packed (no
   *  blank line). Packing of components that share a line is handled by
   *  `agentsctl/component-space-between`.
   */
  '@stylistic/jsx-newline': [
    'error',
    { allowMultilines: true, prevent: true },
  ],

  /**
   * One expression per line; `single-child` exempts the inline only child
   *  (`<Text>{'copy'}</Text>`), which is the canonical form of the corpus.
   */
  '@stylistic/jsx-one-expression-per-line': ['error', { allow: 'single-child' }],

  /** Componentes PascalCase; `allowNamespace` cubre `motion.div`/`UI.X`. */
  '@stylistic/jsx-pascal-case': ['error', { allowNamespace: true }],

  /** JSX attributes with double quotes (the rest of the code stays single). */
  '@stylistic/jsx-quotes': ['error', 'prefer-double'],

  /**
   * Empty tags stay self-closing (components and HTML): `<Foo />`,
   *  `<div />`. The rule defaults cover both (component and html).
   */
  '@stylistic/jsx-self-closing-comp': 'error',

  /** `prop={true}` → `prop` (v6). */
  '@stylistic/jsx-shorthand-boolean': 'error',

  /** `<Fragment>`/`<React.Fragment>` sin props → `<>...</>` (v6). */
  '@stylistic/jsx-shorthand-fragment': 'error',

  /**
   * `<Foo/>` becomes `<Foo />`; the remaining tag gaps keep their
   *  defaults.
   */
  '@stylistic/jsx-tag-spacing': ['error', { beforeSelfClosing: 'always' }],

  /**
   * Multiline JSX in declaration, assignment, return or arrow goes inside
   *  parentheses (rule defaults; condition, logical and prop positions are
   *  exempt because the local layout already wraps them when they span
   *  lines).
   */
  '@stylistic/jsx-wrap-multilines': 'error',
}
