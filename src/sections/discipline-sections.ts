/**
 * Groups structural discipline sections — one section is one named theme of this package.
 *  This is the module's POLICY block: anti-patterns, declaration order, named conditions,
 *  dedicated constants/types and entry cohesion.
 * @file discipline-sections.ts
 */

import type { Linter } from 'eslint'

/**
 * Antipatrones modernos: ternarios inútiles, else-return, APIs legacy,
 *  destructuring obligatorio (declaraciones Y asignaciones, props
 *  renombradas incluidas).
 */
export const antiPatternRules: Linter.RulesRecord = {
  '@typescript-eslint/prefer-as-const': 'error',
  '@typescript-eslint/prefer-enum-initializers': 'error',
  '@typescript-eslint/prefer-for-of': 'error',
  '@typescript-eslint/prefer-literal-enum-member': 'error',
  '@typescript-eslint/return-await': 'error',

  /**
   * Native date APIs stay out (local `no-native-date`): every timestamp, parse/format and
   *  zone query goes through the platform date module (`apps/shared/date`, Temporal API) —
   *  `new Date`, the `Date` statics and `Intl.DateTimeFormat` never appear in app code.
   */
  'agentsctl/no-native-date': 'error',
  'no-else-return': 'error',
  'no-lonely-if': 'error',
  'no-promise-executor-return': ['error', { allowVoid: true }],
  'no-unneeded-ternary': 'error',
  'object-shorthand': ['error', 'always'],

  /**
   * Prefers destructuring (core): `const { foo } = obj` over
   *  `const foo = obj.foo`, renamed properties included (`{ foo: bar }`)
   *  and assignments (`({ foo } = obj)`).
   */
  'prefer-destructuring': [
    'error',
    {
      AssignmentExpression: { array: true, object: true },
      VariableDeclarator: { array: true, object: true },
    },
    { enforceForRenamedProperties: true },
  ],
  'prefer-object-has-own': 'error',
  'prefer-object-spread': 'error',
  'prefer-rest-params': 'error',
  'prefer-spread': 'error',
  'prefer-template': 'error',
}

/**
 * Enforces statement, conditional and console discipline plus
 *  declaration order: constants and contracts BEFORE the functions
 *  that use them (module-level reference-before-define is a TDZ risk
 *  and confuses reading, function hoisting is idiomatic and exempt).
 */
export const disciplineRules: Linter.RulesRecord = {
  '@typescript-eslint/default-param-last': 'error',
  '@typescript-eslint/init-declarations': 'error',
  '@typescript-eslint/no-shadow': 'error',
  '@typescript-eslint/no-use-before-define': [
    'error',
    {
      functions: true,
      typedefs: true,
      variables: true,
    },
  ],

  /**
   * Docblock wrap alignment (local): wrapped comment paragraphs indent
   *  their continuation lines one blank beyond the parent line, so the
   *  wrap stays a deliberate one (the md twin `md-wrap-continuation`
   *  carries the same contract over the markdown corpus).
   */
  'agentsctl/docblock-continuation-indent': 'error',

  /**
   * English comments: every comment is English prose — only the Spanish
   *  i18n copy resources keep Spanish strings, and those are data rather
   *  than comments. The detector ignores code spans, URLs and directives.
   */
  'agentsctl/english-comments': 'error',
  'agentsctl/english-content': 'error',

  /**
   * JSDoc prose quality: summaries name concrete behavior, `@param`
   *  descriptions explain the real role of the parameter and `@returns`
   *  descriptions name the value plus its shape. Placeholder prose and
   *  undersized descriptions are rejected.
   */
  'agentsctl/jsdoc-quality': 'error',

  /**
   * Bans ESLint directives in source: silence by comment
   *  (`disable*`/`enable`/inline-config) is forbidden — scope exceptions
   *  are declared through appBlock/extras with justification, in the
   *  composition, never hidden inside the file.
   */
  'agentsctl/no-eslint-disable': 'error',

  /**
   * Bans loops without an exit condition (local `no-infinite-loop`):
   *  `for (;;)` is forbidden — the exit condition is named in the loop
   *  header, while `while (true)` is covered by the native
   *  `no-constant-condition` (checkLoops: 'all', above).
   */
  'agentsctl/no-infinite-loop': 'error',
  'curly': [
    'error',
    'multi-line',
    'consistent',
  ],
  'eqeqeq': [
    'error',
    'always',
    { null: 'ignore' },
  ],
  'no-console': ['error', { allow: ['error', 'info'] }],

  /**
   * Catches infinite loops caused by a constant condition:
   *  `while (true)` included (`checkLoops: 'all'`). In-house supervisor
   *  loops name their exit condition, so an accidental one is caught by
   *  the rule.
   */
  'no-constant-condition': ['error', { checkLoops: 'all' }],
  'no-extra-boolean-cast': 'error',
  'no-nested-ternary': 'error',

  /**
   * Catches loops whose condition never changes (variables not modified
   *  in the body): a classic timing error. The rule reports the dead
   *  condition even when its shape is dynamic.
   */
  'no-unmodified-loop-condition': 'error',
  'prefer-const': 'error',
}

/**
 * Requires named conditions (local `agentsctl` rules): inline
 *  comparisons used as an `if`/ternary/`case` test or as a `return`
 *  value are extracted into named predicate variables or functions
 *  (`const isFoo = bar === 'foo'`). The condition becomes documented
 *  and repeated comparisons converge on a single name. Loops are
 *  exempt (re-evaluation per iteration), and on returns the owner with
 *  a named condition, an annotated `: boolean` return or an ES getter
 *  IS the endorsed definition (exempt).
 *
 * Once named, the condition COMPOSES with the predicate helpers of the
 *  project utils family (`no-raw-predicates`): raw operators
 *  (`typeof`/`===`/order) do not write conditions, and
 *  `isString`/`isEquals`/`isGreaterThan`/... are the only place for
 *  operators. GENERIC DEFAULT: the helper family lives wherever the
 *  consumer declares it (`predicateBarrel` option) and its own files are
 *  exempt through `ignoreFilePatterns` — with no barrel configured the
 *  rule reports without an autofix import.
 */
export const conditionalRules: Linter.RulesRecord = {
  'agentsctl/no-loose-conditionals': 'error',
  'agentsctl/no-raw-predicates': 'error',
}

/**
 * Keeps constants and type declarations in dedicated files (local
 *  `agentsctl` rule): logic files do NOT declare module-level constants
 *  or types — they live in the dedicated files of the family directory
 *  (`types.ts`/`constants.ts`, or `*-types.ts`/`*-constants.ts`, or
 *  the `contracts` of their scope) as contracts shared by
 *  scope/family, and are consumed through imports. Function values
 *  (family helpers) stay in their family module.
 */
export const declarationRules: Linter.RulesRecord = {
  /**
   * Merges consecutive destructuring from the same source (local): the
   *  statements combine into one declaration (`const { a, b } = obj`),
   *  while arrays and patterns with rest/annotation do not merge.
   *  Fixable.
   */
  'agentsctl/merge-destructuring': 'error',
  'agentsctl/no-loose-declarations': 'error',

  /**
   * Moves destructuring out of declared function signatures (local):
   *  the param is received whole and the pattern is declared at the top
   *  of the body (`function X(props) { const { a } = props }`). Fixable,
   *  and arrows (inline callbacks) stay out.
   */
  'agentsctl/no-param-destructuring': 'error',

  /**
   * Collapses repeated prop destructuring in params (local): when a
   *  declared function reads the same prop of a parameter 2+ times, it
   *  destructures it once at the top of the body and uses the local name
   *  (`const { contents } = planDraft` + `contents`). Fixable, flat reads
   *  only (method calls, writes and optional access stay out).
   */
  'agentsctl/prefer-param-destructuring': 'error',
}

/**
 * Keeps entry files cohesive (composition roots): `main.{ts,tsx}`/
 *  `app.ts`/`server.ts` under `src/` carry imports, UPPER_SNAKE
 *  contracts and the exported API. Inline logic, loose types and
 *  camelCase variables live in their family module, and the entry only
 *  composes.
 */
export const entryRules: Linter.RulesRecord = {
  'agentsctl/no-entry-inline-logic': [
    'error',
    {
      patterns: [
        '**/src/main.ts',
        '**/src/main.tsx',
        '**/src/**/app.ts',
        '**/src/**/server.ts',
      ],
    },
  ],
}
